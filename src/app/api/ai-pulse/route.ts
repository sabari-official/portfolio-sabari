import dns from "node:dns";
import { NextRequest, NextResponse } from "next/server";
import type { AiPulseMode } from "@/lib/types";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // ignore in edge environments
}

export interface AiPulseItem {
  id: string;
  kind: "news" | "motivation" | "tagline" | "domain";
  label: string;
  title: string;
  url: string;
  sourceName: string;
}

export interface AiSourceStatus {
  id: string;
  name: string;
  enabled: boolean;
  count: number;
  endpoint: string;
}

const AI_MOTIVATION_QUOTES: AiPulseItem[] = [
  {
    id: "mot-1",
    kind: "motivation",
    label: "AI Motivation Quote",
    title: "Understand the failure mode deeply before adding another model layer.",
    url: "",
    sourceName: "AI Engineering Quotes",
  },
  {
    id: "mot-2",
    kind: "motivation",
    label: "AI Motivation Quote",
    title: "Deterministic software scaffolding turns probabilistic intelligence into dependable products.",
    url: "",
    sourceName: "AI Engineering Quotes",
  },
  {
    id: "mot-3",
    kind: "motivation",
    label: "AI Motivation Quote",
    title: "Every reliable AI agent starts with clean observability, strict evaluations, and honest latency budgets.",
    url: "",
    sourceName: "AI Engineering Quotes",
  },
  {
    id: "mot-4",
    kind: "motivation",
    label: "AI Motivation Quote",
    title: "Turn cutting-edge research into practical systems that solve real human bottlenecks.",
    url: "",
    sourceName: "AI Engineering Quotes",
  },
];

const AI_RELATED_TAGLINES: AiPulseItem[] = [
  {
    id: "tag-1",
    kind: "tagline",
    label: "AI Tagline",
    title: "Orchestrating multi-agent intelligence with deterministic systems precision.",
    url: "#projects",
    sourceName: "AI Taglines",
  },
  {
    id: "tag-2",
    kind: "tagline",
    label: "AI Tagline",
    title: "Context-grounded RAG, structured computer vision, and full-stack AI execution.",
    url: "#projects",
    sourceName: "AI Taglines",
  },
  {
    id: "tag-3",
    kind: "tagline",
    label: "AI Tagline",
    title: "From foundation models to verified, production-ready AI applications.",
    url: "#skills",
    sourceName: "AI Taglines",
  },
];

const CURATED_TECH_NEWS_FALLBACK: AiPulseItem[] = [
  {
    id: "dom-1",
    kind: "news",
    label: "Live AI & Tech News",
    title: "Multi-agent debugging architectures pair automated test harnesses with structured log reasoning.",
    url: "#projects",
    sourceName: "Curated AI Wire",
  },
  {
    id: "dom-2",
    kind: "news",
    label: "Live AI & Tech News",
    title: "Hybrid sparse + dense retrieval with pgvector drives higher faithfulness in technical RAG assistants.",
    url: "#projects",
    sourceName: "Curated AI Wire",
  },
];

let cachedKey = "";
let cachedResult: { items: AiPulseItem[]; hnCount: number; devtoCount: number; expiry: number } | null = null;

function isSafeHttpUrl(val: string): boolean {
  return /^https:\/\/[^\s]+$/i.test(val);
}

async function fetchLiveTechNews(
  enabledSources: string[],
  forceRefresh: boolean
): Promise<{ newsItems: AiPulseItem[]; hnCount: number; devtoCount: number }> {
  const key = enabledSources.slice().sort().join(",");
  const now = Date.now();
  if (!forceRefresh && cachedResult && cachedKey === key && now < cachedResult.expiry) {
    return {
      newsItems: cachedResult.items,
      hnCount: cachedResult.hnCount,
      devtoCount: cachedResult.devtoCount,
    };
  }

  const useHn = enabledSources.includes("hn");
  const useDevto = enabledSources.includes("devto");
  const headers = {
    "User-Agent": "SabarivasanPortfolio/1.0 (+https://github.com/sabari-official)",
    Accept: "application/json",
  };

  const [hnRes, devRes] = await Promise.allSettled([
    useHn
      ? fetch(
          "https://hn.algolia.com/api/v1/search_by_date?query=AI+OR+LLM+OR+agents+OR+RAG&tags=story&hitsPerPage=8",
          { headers, signal: AbortSignal.timeout(3500), cache: "no-store" }
        )
      : Promise.resolve(null),
    useDevto
      ? fetch("https://dev.to/api/articles?tag=ai&top=7&per_page=6", {
          headers,
          signal: AbortSignal.timeout(3500),
          cache: "no-store",
        })
      : Promise.resolve(null),
  ]);

  const collected: AiPulseItem[] = [];
  let hnCount = 0;
  let devtoCount = 0;

  if (hnRes.status === "fulfilled" && hnRes.value?.ok) {
    try {
      const data = (await hnRes.value.json()) as {
        hits?: Array<{ objectID?: string; title?: string; url?: string }>;
      };
      for (const hit of data.hits || []) {
        const title = (hit.title || "").trim();
        const url = (hit.url || "").trim();
        if (title.length >= 18 && title.length <= 125 && isSafeHttpUrl(url)) {
          collected.push({
            id: `hn-${hit.objectID || collected.length}`,
            kind: "news",
            label: "Live Tech News",
            title,
            url,
            sourceName: "Hacker News Algolia",
          });
          hnCount++;
        }
        if (hnCount >= 4) break;
      }
    } catch {
      // ignore parse failure
    }
  }

  if (devRes.status === "fulfilled" && devRes.value?.ok) {
    try {
      const articles = (await devRes.value.json()) as Array<{
        id?: number;
        title?: string;
        url?: string;
      }>;
      for (const art of articles) {
        const title = (art.title || "").trim();
        const url = (art.url || "").trim();
        if (title.length >= 18 && title.length <= 125 && isSafeHttpUrl(url)) {
          collected.push({
            id: `devto-${art.id || collected.length}`,
            kind: "news",
            label: "Live Tech News",
            title,
            url,
            sourceName: "Dev.to AI Articles",
          });
          devtoCount++;
        }
        if (devtoCount >= 3) break;
      }
    } catch {
      // ignore parse failure
    }
  }

  const newsItems = collected.length > 0 ? collected : CURATED_TECH_NEWS_FALLBACK;

  // Only cache for 15 minutes when live network items actually succeeded; avoid caching 0-item network timeouts
  if (hnCount > 0 || devtoCount > 0) {
    cachedKey = key;
    cachedResult = {
      items: newsItems,
      hnCount,
      devtoCount,
      expiry: now + 15 * 60 * 1000,
    };
  }
  return { newsItems, hnCount, devtoCount };
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const modeParam = (sp.get("mode") || "auto") as AiPulseMode;
  const sourcesParam = (sp.get("sources") || "hn,devto,motivation,tagline")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const forceRefresh = sp.get("refresh") === "1";

  const { newsItems, hnCount, devtoCount } = await fetchLiveTechNews(sourcesParam, forceRefresh);
  const useMotivation = sourcesParam.includes("motivation");
  const useTagline = sourcesParam.includes("tagline");

  const sourcesSummary: AiSourceStatus[] = [
    {
      id: "hn",
      name: "Live Tech News (HN)",
      enabled: sourcesParam.includes("hn"),
      count: hnCount,
      endpoint: "hn.algolia.com/api/v1",
    },
    {
      id: "devto",
      name: "Live AI News (Dev.to)",
      enabled: sourcesParam.includes("devto"),
      count: devtoCount,
      endpoint: "dev.to/api/articles?tag=ai",
    },
    {
      id: "motivation",
      name: "AI Motivation Quotes",
      enabled: useMotivation,
      count: useMotivation ? AI_MOTIVATION_QUOTES.length : 0,
      endpoint: "curated://motivation-quotes",
    },
    {
      id: "tagline",
      name: "AI-Related Taglines",
      enabled: useTagline,
      count: useTagline ? AI_RELATED_TAGLINES.length : 0,
      endpoint: "curated://ai-taglines",
    },
  ];

  let items: AiPulseItem[];
  if (modeParam === "motivation") {
    items = AI_MOTIVATION_QUOTES;
  } else if (modeParam === "tagline") {
    items = AI_RELATED_TAGLINES;
  } else if (modeParam === "news") {
    items = newsItems;
  } else {
    items = [];
    const motPool = useMotivation ? AI_MOTIVATION_QUOTES : [];
    const tagPool = useTagline ? AI_RELATED_TAGLINES : [];
    const maxLen = Math.max(newsItems.length, motPool.length, tagPool.length);
    for (let i = 0; i < maxLen; i++) {
      if (newsItems[i]) items.push(newsItems[i]);
      if (motPool[i]) items.push(motPool[i]);
      if (tagPool[i]) items.push(tagPool[i]);
    }
    if (items.length === 0) items = CURATED_TECH_NEWS_FALLBACK;
  }

  return NextResponse.json(
    {
      items,
      mode: modeParam,
      sourcesSummary,
      updatedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control":
          forceRefresh || (hnCount === 0 && devtoCount === 0)
            ? "no-store"
            : "public, max-age=300, s-maxage=900, stale-while-revalidate=3600",
      },
    }
  );
}
