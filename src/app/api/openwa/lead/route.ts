import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 15;

type LeadRuntime = typeof globalThis & {
  __portfolioLeadAttempts?: Map<string, number[]>;
  __portfolioLeadSubmissions?: Map<string, number>;
};

const state = globalThis as LeadRuntime;
const attempts = state.__portfolioLeadAttempts ??= new Map<string, number[]>();
const submissions = state.__portfolioLeadSubmissions ??= new Map<string, number>();
const HOUR_MS = 60 * 60_000;
const greeting = "Halo! Terima kasih sudah tertarik dengan portofolio Reynaldi. Pesan ini dikirim sesuai persetujuan Anda dari chat di situs. Silakan balas pesan ini jika ingin membahas proyek, kolaborasi, atau peluang kerja. 😊";

async function fallbackUrl() {
  const number = process.env.PORTFOLIO_WHATSAPP_NUMBER?.replace(/\D/g, "");
  if (number) return `https://wa.me/${number}`;

  const baseUrl = process.env.OPENWA_API_URL || "http://127.0.0.1:2785";
  const sessionId = process.env.OPENWA_SESSION_ID;
  const apiKey = process.env.OPENWA_API_KEY;
  if (sessionId && apiKey) {
    try {
      const response = await fetch(new URL(`/api/sessions/${encodeURIComponent(sessionId)}`, baseUrl), {
        headers: { "X-API-Key": apiKey },
        signal: AbortSignal.timeout(3_000),
        cache: "no-store",
      });
      if (response.ok) {
        const session = await response.json() as { phone?: unknown };
        if (typeof session.phone === "string") {
          const sessionNumber = session.phone.replace(/\D/g, "");
          if (/^\d{10,15}$/.test(sessionNumber)) return `https://wa.me/${sessionNumber}`;
        }
      }
    } catch {
      // Fall through to the published email contact if OpenWA is unavailable.
    }
  }
  return `mailto:${process.env.PORTFOLIO_CONTACT_EMAIL || "reynaldidrajat@gmail.com"}`;
}

function normalizeIndonesianPhone(input: string) {
  const digits = input.replace(/\D/g, "");
  const international = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return /^628\d{8,11}$/.test(international) ? international : null;
}

export async function POST(request: Request) {
  let body: { phone?: unknown; consent?: unknown; submissionId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Format permintaan tidak valid." }, { status: 400 });
  }

  const sourceIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")?.trim()
    || "local-client";
  const ipKey = createHash("sha256").update(sourceIp).digest("hex");
  const now = Date.now();
  const recentAttempts = (attempts.get(ipKey) ?? []).filter((timestamp) => now - timestamp < HOUR_MS);
  if (recentAttempts.length >= 3) {
    attempts.set(ipKey, recentAttempts);
    return NextResponse.json({ message: "Batas percobaan tercapai. Silakan coba lagi nanti atau hubungi Reynaldi lewat email." }, { status: 429 });
  }
  recentAttempts.push(now);
  attempts.set(ipKey, recentAttempts);

  if (body.consent !== true) {
    return NextResponse.json({ message: "Mohon beri persetujuan sebelum meminta pesan sapaan WhatsApp." }, { status: 400 });
  }
  if (typeof body.phone !== "string" || body.phone.length > 40) {
    return NextResponse.json({ message: "Masukkan nomor WhatsApp Indonesia yang valid, contoh 081234567890 😊" }, { status: 400 });
  }
  const phone = normalizeIndonesianPhone(body.phone);
  if (!phone) {
    return NextResponse.json({ message: "Hmm, format nomor WhatsApp-nya kurang lengkap. Coba format 081234567890 atau 6281234567890 😊" }, { status: 400 });
  }
  if (typeof body.submissionId !== "string" || !/^[a-f0-9-]{36}$/i.test(body.submissionId)) {
    return NextResponse.json({ message: "Permintaan tidak valid. Silakan coba lagi." }, { status: 400 });
  }

  const submissionKey = createHash("sha256").update(body.submissionId).digest("hex");
  for (const [key, timestamp] of submissions) {
    if (now - timestamp > HOUR_MS) submissions.delete(key);
  }
  if (submissions.has(submissionKey)) {
    return NextResponse.json({ message: "Permintaan ini sudah diproses. Silakan cek WhatsApp Anda." });
  }
  submissions.set(submissionKey, now);

  const baseUrl = process.env.OPENWA_API_URL || "http://127.0.0.1:2785";
  const sessionId = process.env.OPENWA_SESSION_ID;
  const apiKey = process.env.OPENWA_API_KEY;
  if (!sessionId || !apiKey) {
    submissions.delete(submissionKey);
    return NextResponse.json({
      message: "WhatsApp otomatis sedang belum siap. Anda bisa menghubungi Reynaldi secara manual melalui kontak ini:",
      fallbackUrl: await fallbackUrl(),
    }, { status: 503 });
  }

  try {
    const response = await fetch(
      new URL(`/api/sessions/${encodeURIComponent(sessionId)}/messages/send-text`, baseUrl),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": apiKey,
          "Idempotency-Key": `portfolio-lead-${submissionKey}`,
        },
        body: JSON.stringify({ chatId: `${phone}@c.us`, text: greeting }),
        signal: AbortSignal.timeout(10_000),
        cache: "no-store",
      },
    );
    if (!response.ok) throw new Error(`OpenWA send returned HTTP ${response.status}`);
    return NextResponse.json({ message: "Terima kasih! Pesan sapaan sudah dikirim ke WhatsApp Anda. Silakan cek ya 📲" });
  } catch {
    submissions.delete(submissionKey);
    return NextResponse.json({
      message: "Wah, WhatsApp otomatis sedang mengalami kendala. Anda bisa menghubungi Reynaldi secara manual melalui kontak ini:",
      fallbackUrl: await fallbackUrl(),
    }, { status: 502 });
  }
}
