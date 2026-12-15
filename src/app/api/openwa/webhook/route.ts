import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

type ChatMessage = { role: "user" | "assistant"; content: string };
type OpenWaMessage = {
  id?: string;
  chatId?: string;
  body?: string;
  type?: string;
  fromMe?: boolean;
  isGroup?: boolean;
  kind?: string;
};
type OpenWaEvent = {
  event?: string;
  sessionId?: string;
  idempotencyKey?: string;
  data?: OpenWaMessage;
};
type QueuedInbound = {
  id: string;
  text: string;
  resolve: () => void;
  reject: (error: Error) => void;
};
type ChatQueue = { items: QueuedInbound[]; timer?: ReturnType<typeof setTimeout>; processing: boolean };

type WebhookRuntimeState = typeof globalThis & {
  __portfolioWaConversations?: Map<string, ChatMessage[]>;
  __portfolioWaInFlight?: Map<string, Promise<void>>;
  __portfolioWaProcessed?: Map<string, number>;
  __portfolioWaRate?: Map<string, number[]>;
  __portfolioWaDailyNotice?: Map<string, number>;
  __portfolioWaQueues?: Map<string, ChatQueue>;
};

const runtimeState = globalThis as WebhookRuntimeState;
const conversations = runtimeState.__portfolioWaConversations ??= new Map<string, ChatMessage[]>();
const inFlight = runtimeState.__portfolioWaInFlight ??= new Map<string, Promise<void>>();
const processed = runtimeState.__portfolioWaProcessed ??= new Map<string, number>();
const rateWindow = runtimeState.__portfolioWaRate ??= new Map<string, number[]>();
const dailyNotice = runtimeState.__portfolioWaDailyNotice ??= new Map<string, number>();
const chatQueues = runtimeState.__portfolioWaQueues ??= new Map<string, ChatQueue>();

function validSignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = Buffer.from(`sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`);
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function allowMessage(chatId: string, now: number) {
  const chatRecent = (rateWindow.get(chatId) ?? []).filter((timestamp) => now - timestamp < 24 * 60 * 60_000);
  if (chatRecent.length >= 30) {
    rateWindow.set(chatId, chatRecent);
    return false;
  }
  chatRecent.push(now);
  rateWindow.set(chatId, chatRecent);
  if (rateWindow.size > 500) {
    for (const [id, timestamps] of rateWindow) {
      if (timestamps.every((timestamp) => now - timestamp >= 24 * 60 * 60_000)) rateWindow.delete(id);
      if (rateWindow.size <= 400) break;
    }
  }
  return true;
}

function pruneProcessed(now: number) {
  for (const [key, timestamp] of processed) {
    if (now - timestamp > 24 * 60 * 60 * 1000) processed.delete(key);
  }
  while (processed.size > 5000) {
    const oldest = processed.keys().next().value;
    if (!oldest) break;
    processed.delete(oldest);
  }
}

async function answerOnWhatsApp(chatId: string, inboundKey: string, text: string) {
  const chatApiUrl = process.env.PORTFOLIO_CHAT_API_URL || "http://127.0.0.1:3000/api/chat";
  const sessionId = process.env.OPENWA_SESSION_ID;
  const apiKey = process.env.OPENWA_API_KEY;
  if (!sessionId || !apiKey) throw new Error("OpenWA session configuration is missing");

  const history = conversations.get(chatId) ?? [];
  const promptMessages = [...history, { role: "user" as const, content: text }].slice(-12);
  const chatResponse = await fetch(chatApiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: promptMessages, clientId: `wa:${createHash("sha256").update(chatId).digest("hex")}` }),
    signal: AbortSignal.timeout(25_000),
    cache: "no-store",
  });
  if (!chatResponse.ok) throw new Error(`Portfolio assistant returned HTTP ${chatResponse.status}`);
  const chatResult = await chatResponse.json() as { reply?: unknown };
  const reply = typeof chatResult.reply === "string" ? chatResult.reply.trim() : "";
  if (!reply) throw new Error("Portfolio assistant returned an empty reply");

  await sendWhatsAppText(chatId, inboundKey, reply);

  const updatedHistory: ChatMessage[] = [...promptMessages, { role: "assistant", content: reply }];
  conversations.set(chatId, updatedHistory.slice(-12));
  if (conversations.size > 500) conversations.delete(conversations.keys().next().value!);
}

async function sendWhatsAppText(chatId: string, inboundKey: string, text: string) {
  const openWaApiUrl = process.env.OPENWA_API_URL || "http://127.0.0.1:2785";
  const sessionId = process.env.OPENWA_SESSION_ID;
  const apiKey = process.env.OPENWA_API_KEY;
  if (!sessionId || !apiKey) throw new Error("OpenWA session configuration is missing");
  const sendUrl = new URL(`/api/sessions/${encodeURIComponent(sessionId)}/messages/send-text`, openWaApiUrl);
  const sendKey = `portfolio-wa-${createHash("sha256").update(`${sessionId}:${inboundKey}`).digest("hex")}`;
  const sendResponse = await fetch(sendUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-Key": apiKey, "Idempotency-Key": sendKey },
    body: JSON.stringify({ chatId, text: text.slice(0, 4096) }),
    signal: AbortSignal.timeout(25_000),
    cache: "no-store",
  });
  if (!sendResponse.ok) throw new Error(`OpenWA send returned HTTP ${sendResponse.status}`);
}

function flushChatQueue(chatId: string) {
  const queue = chatQueues.get(chatId);
  if (!queue || queue.processing || queue.items.length === 0) return;
  queue.processing = true;
  const batch = queue.items.splice(0);
  const batchKey = createHash("sha256").update(batch.map((item) => item.id).join(":" )).digest("hex");
  const combinedText = batch.map((item) => item.text).join("\n");
  void answerOnWhatsApp(chatId, batchKey, combinedText)
    .then(() => {
      const now = Date.now();
      for (const item of batch) {
        processed.set(item.id, now);
        inFlight.delete(item.id);
        item.resolve();
      }
    })
    .catch((error: unknown) => {
      for (const item of batch) {
        inFlight.delete(item.id);
        item.reject(error instanceof Error ? error : new Error("Reply delivery failed"));
      }
    })
    .finally(() => {
      queue.processing = false;
      if (queue.items.length > 0) {
        queue.timer = setTimeout(() => flushChatQueue(chatId), 3_000);
      } else {
        chatQueues.delete(chatId);
      }
    });
}

function enqueueChatAnswer(chatId: string, inboundKey: string, text: string) {
  let queue = chatQueues.get(chatId);
  if (!queue) {
    queue = { items: [], processing: false };
    chatQueues.set(chatId, queue);
  }
  if (queue.timer) clearTimeout(queue.timer);
  const promise = new Promise<void>((resolve, reject) => {
    queue!.items.push({ id: inboundKey, text, resolve, reject });
  });
  const queuedEvent = queue.items[queue.items.length - 1];
  if (queuedEvent) inFlight.set(inboundKey, promise);
  queue.timer = setTimeout(() => flushChatQueue(chatId), 3_000);
  return promise;
}

export async function GET() {
  return NextResponse.json({ ok: true, service: "portfolio-openwa-webhook" });
}

export async function POST(request: Request) {
  if (process.env.OPENWA_REPLY_ENABLED === "false") {
    return NextResponse.json({ ok: true, ignored: true, reason: "reply_paused" });
  }
  const secret = process.env.OPENWA_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > 1_000_000) {
    return NextResponse.json({ error: "Webhook payload is too large" }, { status: 413 });
  }
  if (!validSignature(rawBody, request.headers.get("x-openwa-signature"), secret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event: OpenWaEvent;
  try {
    event = JSON.parse(rawBody) as OpenWaEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (event.event !== "message.received") return NextResponse.json({ ok: true, ignored: true });
  if (event.sessionId !== process.env.OPENWA_SESSION_ID) {
    return NextResponse.json({ error: "Unexpected OpenWA session" }, { status: 403 });
  }
  const message = event.data;
  const chatId = message?.chatId;
  const text = message?.body?.trim();
  if (
    !chatId || !text || text.length > 1200 || message?.fromMe !== false ||
    message?.isGroup === true || message?.kind === "group" || message?.kind === "channel" ||
    message?.kind === "status" || message?.kind === "broadcast" || message?.type !== "text"
  ) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const now = Date.now();
  pruneProcessed(now);
  const inboundKey = event.idempotencyKey || request.headers.get("x-openwa-idempotency-key") || message.id;
  if (!inboundKey) return NextResponse.json({ error: "Missing inbound idempotency key" }, { status: 400 });
  if (processed.has(inboundKey)) return NextResponse.json({ ok: true, duplicate: true });

  const pending = inFlight.get(inboundKey);
  if (pending) {
    try {
      await pending;
      return NextResponse.json({ ok: true, duplicate: true });
    } catch {
      return NextResponse.json({ error: "Reply delivery failed" }, { status: 502 });
    }
  }

  if (!allowMessage(chatId, now)) {
    const lastDailyNotice = dailyNotice.get(chatId) ?? 0;
    if (now - lastDailyNotice >= 24 * 60 * 60_000) {
      dailyNotice.set(chatId, now);
      try {
        await sendWhatsAppText(
          chatId,
          `${inboundKey}:daily-limit`,
          "Wah, sepertinya obrolan kita hari ini sudah cukup panjang 😊 Untuk informasi lebih lengkap, silakan hubungi Reynaldi lewat bagian Contact di situs portofolionya. Sampai jumpa! 🚀",
        );
      } catch (error) {
        dailyNotice.delete(chatId);
        console.error("OpenWA daily-limit notice failed", error instanceof Error ? error.message : "unknown error");
        return NextResponse.json({ error: "Reply delivery failed" }, { status: 502 });
      }
      return NextResponse.json({ ok: true, notice: "daily_limit" });
    }
    return NextResponse.json({ ok: true, ignored: true, reason: "daily_limit" });
  }

  const operation = enqueueChatAnswer(chatId, inboundKey, text);
  try {
    await operation;
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("OpenWA inbound reply failed", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Reply delivery failed" }, { status: 502 });
  }
}
