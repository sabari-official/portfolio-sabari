import { publishedPortfolio } from "@/data/portfolio";
import type { PortfolioSnapshot, ProjectItem } from "@/lib/types";

/**
 * Studio is strictly local-only AND opt-in via the dedicated `npm run studio` command.
 * Automatically disabled on Vercel (`VERCEL === "1"`), when `DISABLE_STUDIO === "true"`,
 * or whenever running normal portfolio commands (`npm run dev`, `npm run start`) without `ENABLE_STUDIO=true`.
 */
export function isStudioDisabled(): boolean {
  return (
    process.env.VERCEL === "1" ||
    process.env.DISABLE_STUDIO === "true" ||
    process.env.ENABLE_STUDIO !== "true"
  );
}

/**
 * Unified public snapshot reader following docs/VERCEL_LOCAL_STUDIO_GUIDE.md:
 * - On Vercel (or USE_STATIC_SNAPSHOT=true): returns static TypeScript snapshot (zero SQLite).
 * - Locally: reads SQLite published state so instant live /studio edits stream via SSE.
 */
export function getPublicPortfolioSnapshot(): PortfolioSnapshot {
  if (process.env.VERCEL === "1" || process.env.USE_STATIC_SNAPSHOT === "true") {
    return publishedPortfolio;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const queries = require("../db/queries") as typeof import("../db/queries");
    return queries.getPortfolioSnapshot("published");
  } catch {
    return publishedPortfolio;
  }
}

export function getPublicProjectBySlug(slug: string): ProjectItem | null {
  const snap = getPublicPortfolioSnapshot();
  return snap.projects.find((p) => p.slug === slug) || null;
}

export function resolvePublicSiteUrl(canonicalOverride?: string): string {
  const candidate =
    canonicalOverride?.trim() ||
    getPublicPortfolioSnapshot().metadata.canonicalUrl?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "");
  if (candidate && /^https?:\/\//i.test(candidate)) {
    return candidate.replace(/\/+$/, "");
  }
  return "https://sabarivasan-portfolio.vercel.app";
}
