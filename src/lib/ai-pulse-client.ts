import type { AiPulseItem, AiSourceStatus } from "@/app/api/ai-pulse/route";
import type { AiPulseMode } from "@/lib/types";

function isSafeHttps(url: string): boolean {
  return /^https:\/\/[^\s]+$/i.test(url);
}

/**
 * Fetches `/api/ai-pulse` from the server first (fastest on Vercel/unblocked hosts),
 * and automatically falls back to direct browser CORS requests to HN Algolia & Dev.to
 * if the local workstation sandbox blocks server outbound HTTPS.
 */
export async function fetchLiveAiPulseWithFallback(
  mode: AiPulseMode,
  sources: string[],
  forceRefresh = false
): Promise<{ items: AiPulseItem[]; sourcesSummary: AiSourceStatus[] }> {
  const sourcesParam = (sources.length ? sources : ["hn", "devto", "motivation", "tagline"]).join(",");
  const serverRes = await fetch(
    `/api/ai-pulse?mode=${encodeURIComponent(mode)}&sources=${encodeURIComponent(sourcesParam)}${forceRefresh ? "&refresh=1" : ""}`,
    { cache: "no-store" }
  );

  let items: AiPulseItem[] = [];
  let sourcesSummary: AiSourceStatus[] = [];

  if (serverRes.ok) {
    const data = (await serverRes.json()) as {
      items?: AiPulseItem[];
      sourcesSummary?: AiSourceStatus[];
    };
    items = data.items || [];
    sourcesSummary = data.sourcesSummary || [];
  }

  const hnRow = sourcesSummary.find((s) => s.id === "hn");
  const devRow = sourcesSummary.find((s) => s.id === "devto");
  const needClientHn = sources.includes("hn") && (hnRow?.count ?? 0) === 0 && mode !== "motivation" && mode !== "tagline" && mode !== "custom";
  const needClientDev = sources.includes("devto") && (devRow?.count ?? 0) === 0 && mode !== "motivation" && mode !== "tagline" && mode !== "custom";

  if (!needClientHn && !needClientDev) {
    return { items, sourcesSummary };
  }

  const browserNews: AiPulseItem[] = [];
  let browserHnCount = hnRow?.count ?? 0;
  let browserDevCount = devRow?.count ?? 0;

  const [cHn, cDev] = await Promise.allSettled([
    needClientHn
      ? fetch(
          "https://hn.algolia.com/api/v1/search_by_date?query=AI+OR+LLM+OR+agents+OR+RAG&tags=story&hitsPerPage=6",
          { signal: AbortSignal.timeout(3500) }
        )
      : Promise.resolve(null),
    needClientDev
      ? fetch("https://dev.to/api/articles?tag=ai&top=7&per_page=6", {
          signal: AbortSignal.timeout(3500),
        })
      : Promise.resolve(null),
  ]);

  if (cHn.status === "fulfilled" && cHn.value?.ok) {
    try {
      const json = (await cHn.value.json()) as {
        hits?: Array<{ objectID?: string; title?: string; url?: string }>;
      };
      for (const hit of json.hits || []) {
        const title = (hit.title || "").trim();
        const url = (hit.url || "").trim();
        if (title.length >= 18 && title.length <= 125 && isSafeHttps(url)) {
          browserNews.push({
            id: `hn-c-${hit.objectID || browserNews.length}`,
            kind: "news",
            label: "Live Tech News",
            title,
            url,
            sourceName: "Hacker News Algolia",
          });
          browserHnCount++;
        }
        if (browserHnCount >= 4) break;
      }
    } catch {
      // ignore
    }
  }

  if (cDev.status === "fulfilled" && cDev.value?.ok) {
    try {
      const json = (await cDev.value.json()) as Array<{
        id?: number;
        title?: string;
        url?: string;
      }>;
      for (const art of json) {
        const title = (art.title || "").trim();
        const url = (art.url || "").trim();
        if (title.length >= 18 && title.length <= 125 && isSafeHttps(url)) {
          browserNews.push({
            id: `dev-c-${art.id || browserNews.length}`,
            kind: "news",
            label: "Live Tech News",
            title,
            url,
            sourceName: "Dev.to AI Articles",
          });
          browserDevCount++;
        }
        if (browserDevCount >= 3) break;
      }
    } catch {
      // ignore
    }
  }

  if (browserNews.length === 0) {
    return { items, sourcesSummary };
  }

  const nonCuratedFallback = items.filter((i) => i.sourceName !== "Curated AI Wire");
  const combined: AiPulseItem[] =
    mode === "news" ? browserNews : [...browserNews, ...nonCuratedFallback];

  const updatedSummary = sourcesSummary.map((s) =>
    s.id === "hn"
      ? { ...s, count: browserHnCount }
      : s.id === "devto"
        ? { ...s, count: browserDevCount }
        : s
  );

  return { items: combined, sourcesSummary: updatedSummary };
}
