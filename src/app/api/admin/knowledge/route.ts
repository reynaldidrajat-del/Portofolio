import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { listKnowledgeEntries, saveKnowledgeEntry, syncCvKnowledge, syncLinkedInKnowledge } from "@/lib/knowledge";

export const runtime = "nodejs";

function authorized(request: Request) {
  const hostHeader = request.headers.get("host")?.toLowerCase() ?? "";
  const host = hostHeader.startsWith("[") ? hostHeader.slice(0, hostHeader.indexOf("]") + 1) : hostHeader.split(":")[0];
  if (!new Set(["localhost", "127.0.0.1", "[::1]"]).has(host)) return false;
  const expected = process.env.KNOWLEDGE_ADMIN_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!expected || !supplied) return false;
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(supplied);
  return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Admin access denied." }, { status: 403 });
  try {
    const query = new URL(request.url).searchParams.get("q") ?? "";
    return NextResponse.json({ entries: await listKnowledgeEntries(query) });
  } catch {
    return NextResponse.json({ error: "Knowledge database is unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Admin access denied." }, { status: 403 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (body.action === "sync-cv") {
    try {
      const count = await syncCvKnowledge();
      return NextResponse.json({ synced: count });
    } catch {
      return NextResponse.json({ error: "Unable to sync CV knowledge." }, { status: 503 });
    }
  }
  if (body.action === "sync-linkedin") {
    try {
      const count = await syncLinkedInKnowledge();
      return NextResponse.json({ synced: count });
    } catch {
      return NextResponse.json({ error: "Unable to sync LinkedIn knowledge." }, { status: 503 });
    }
  }
  const { category, title, language, content } = body;
  if (
    typeof category !== "string" || !/^[a-z][a-z0-9_-]{0,39}$/i.test(category) ||
    typeof title !== "string" || !title.trim() || title.length > 200 ||
    (language !== "en" && language !== "id" && language !== "both") ||
    typeof content !== "string" || !content.trim() || content.length > 10_000
  ) {
    return NextResponse.json({ error: "Category, title, language, or content is invalid." }, { status: 400 });
  }
  const keywords = Array.isArray(body.keywords)
    ? body.keywords.filter((item): item is string => typeof item === "string").map((item) => item.trim().slice(0, 80)).filter(Boolean).slice(0, 30)
    : [];
  try {
    const entry = await saveKnowledgeEntry({
      sourceKey: typeof body.sourceKey === "string" && body.sourceKey.length <= 200 ? body.sourceKey : undefined,
      category,
      title: title.trim(),
      language,
      content: content.trim(),
      keywords,
      source: typeof body.source === "string" && body.source.trim() ? body.source.trim().slice(0, 300) : "manual",
      active: body.active !== false,
    });
    return NextResponse.json({ entry });
  } catch {
    return NextResponse.json({ error: "Unable to save knowledge entry." }, { status: 503 });
  }
}
