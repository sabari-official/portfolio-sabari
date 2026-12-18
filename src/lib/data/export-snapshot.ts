import fs from "node:fs";
import path from "node:path";
import type { PortfolioSnapshot } from "@/lib/types";

const SNAPSHOT_FILE = path.join(process.cwd(), "src", "data", "portfolio.ts");

/**
 * Exports the published SQLite PortfolioSnapshot cleanly to src/data/portfolio.ts
 * so Vercel serves static CDN bundles with zero runtime SQLite dependency.
 */
export function writeStaticSnapshotFile(snapshot: PortfolioSnapshot): void {
  const dir = path.dirname(SNAPSHOT_FILE);
  fs.mkdirSync(dir, { recursive: true });
  const serialized = JSON.stringify(snapshot, null, 2);
  const content = [
    "// Generated automatically by /studio publish_all — synced with published SQLite snapshot",
    'import type { PortfolioSnapshot } from "@/lib/types";',
    "",
    `export const publishedPortfolio: PortfolioSnapshot = ${serialized};`,
    "",
  ].join("\n");
  fs.writeFileSync(SNAPSHOT_FILE, content, "utf-8");
}
