import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { ChatMessage } from "./portfolio-chat";

const WORKERS_AI_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const INFERENCE_TIMEOUT_MS = 18_000;

type ModelMessage = ChatMessage | { role: "system"; content: string };
type CompletionResult = {
  response?: string;
  choices?: { message?: { content?: string | null }; finish_reason?: string }[];
};
type CompletionInput = { messages: ModelMessage[]; max_tokens: number; temperature: number };
type WorkersAI = {
  run(model: typeof WORKERS_AI_MODEL, input: CompletionInput & {
    chat_template_kwargs: { enable_thinking: boolean };
  }): Promise<CompletionResult>;
};

function workersAi() {
  try {
    const { env } = getCloudflareContext();
    return (env as { AI?: WorkersAI }).AI;
  } catch {
    // The binding is absent in the plain Next.js development server.
    return undefined;
  }
}

async function inferOnWorkers(ai: WorkersAI, input: CompletionInput) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      ai.run(WORKERS_AI_MODEL, { ...input, chat_template_kwargs: { enable_thinking: false } }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Workers AI timed out")), INFERENCE_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function replyFrom(result: CompletionResult) {
  const choice = result.choices?.[0];
  if (choice?.finish_reason === "length") return undefined;
  return choice?.message?.content ?? result.response;
}

export function getChatProvider() {
  const ai = workersAi();
  if (ai) {
    return async (messages: ModelMessage[]) => replyFrom(await inferOnWorkers(ai, {
      messages,
      temperature: 0.2,
      max_tokens: 240,
    }));
  }

  const apiKey = process.env.CHAT_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return undefined;

  const baseUrl = (process.env.CHAT_API_BASE_URL || "https://bandelbanget.xyz/v1").replace(/\/+$/, "");
  const model = process.env.CHAT_MODEL || process.env.GEMINI_MODEL || "glm-5.3";
  return async (messages: ModelMessage[]) => {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages, temperature: 0.3, max_tokens: 300 }),
      signal: AbortSignal.timeout(INFERENCE_TIMEOUT_MS),
      cache: "no-store",
    });
    return response.ok ? replyFrom(await response.json()) : undefined;
  };
}
