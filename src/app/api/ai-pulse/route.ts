import { NextResponse } from "next/server";

export interface AiPulseItem {
  id: string;
  kind: "tagline";
  label: "Tech / AI tagline";
  title: string;
  author: string;
  url: "https://programming-quotesapi.vercel.app/docs";
  sourceName: "Programming Quotes API";
}

interface ProgrammingQuote {
  quote?: unknown;
  author?: unknown;
}

const MEMORY_TTL_MS = 90_000;
const TECH_TERMS = /\b(ai|artificial intelligence|machine learning|deep learning|algorithm|code|coding|program(?:ming)?|software|computer|computing|data|database|developer|debugger?|internet|web|technology|technical|digital|robot|system|processor|programming language|server|network|cloud|open source|interface|architecture|hardware|compiler|type hierarchy|requirements)\b/i;
let memoryBatch: { items: AiPulseItem[]; expiresAt: number } | undefined;
let pendingBatch: Promise<AiPulseItem[]> | undefined;

async function fetchWebBatch(): Promise<AiPulseItem[]> {
  try {
    const response = await fetch("https://programming-quotesapi.vercel.app/api/bulk", {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return [];
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return [];

    const seen = new Set<string>();
    return (payload as ProgrammingQuote[])
      .filter((item) => typeof item.quote === "string" && typeof item.author === "string")
      .map<AiPulseItem>((item) => {
        const title = String(item.quote).trim();
        const author = String(item.author).trim();
        return {
          id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 96),
          kind: "tagline",
          label: "Tech / AI tagline",
          title,
          author,
          url: "https://programming-quotesapi.vercel.app/docs",
          sourceName: "Programming Quotes API",
        };
      })
      .filter((item) => {
        const key = item.title.toLowerCase().replace(/\s+/g, " ");
        if (seen.has(key) || item.title.length > 220 || !TECH_TERMS.test(item.title)) return false;
        seen.add(key);
        return item.author.length > 0;
      });
  } catch {
    return [];
  }
}

async function getWebBatch() {
  if (memoryBatch && memoryBatch.expiresAt > Date.now()) return memoryBatch.items;
  if (!pendingBatch) {
    pendingBatch = fetchWebBatch().finally(() => {
      pendingBatch = undefined;
    });
  }
  const items = await pendingBatch;
  memoryBatch = { items, expiresAt: Date.now() + MEMORY_TTL_MS };
  return items;
}

/** Live tech quotes are kept in short-lived process memory and never saved to the portfolio. */
export async function GET() {
  const items = await getWebBatch();
  return NextResponse.json(
    { items, sourceName: "Programming Quotes API", updatedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } }
  );
}
