import fs from "node:fs";
import path from "node:path";
import { normalizeSkillName, resolveLogoCandidates } from "./aliases";

const LOGO_CACHE_DIR = path.join(process.cwd(), "public", "uploads", "tech-logos");

export function sanitizeSvg(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed.toLowerCase().includes("<svg")) return null;
  const cleaned = trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
  if (!/<svg[\s>]/i.test(cleaned)) return null;
  return cleaned;
}

export interface LogoLookupResult {
  normalizedSlug: string;
  matchedLabel: string;
  logoUrl: string;
  logoSource: "simpleicons" | "devicon" | "upload" | "fallback";
  cached: boolean;
}

async function tryFetchSvg(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "SabarivasanPortfolioLogoResolver/1.0" },
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const text = await res.text();
    return sanitizeSvg(text);
  } catch {
    return null;
  }
}

export async function lookupAndCacheTechLogo(
  skillName: string,
  forceRefresh = false
): Promise<LogoLookupResult> {
  fs.mkdirSync(LOGO_CACHE_DIR, { recursive: true });
  const candidates = resolveLogoCandidates(skillName);
  const primary = candidates[0];
  const slug = primary?.slug || normalizeSkillName(skillName) || "tech";
  const localFile = path.join(LOGO_CACHE_DIR, `${slug}.svg`);
  const publicUrl = `/uploads/tech-logos/${slug}.svg`;

  if (!forceRefresh && fs.existsSync(localFile)) {
    return {
      normalizedSlug: slug,
      matchedLabel: primary?.label || skillName,
      logoUrl: publicUrl,
      logoSource: primary?.devicon ? "devicon" : "simpleicons",
      cached: true,
    };
  }

  // Prefer Devicon original color icons first for rich recognizable brand identity, then Simple Icons
  if (primary?.devicon) {
    const deviconUrl = `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${primary.devicon}`;
    const svg = await tryFetchSvg(deviconUrl);
    if (svg) {
      fs.writeFileSync(localFile, svg, "utf-8");
      return {
        normalizedSlug: slug,
        matchedLabel: primary.label,
        logoUrl: publicUrl,
        logoSource: "devicon",
        cached: false,
      };
    }
  }

  if (primary?.simpleIcon) {
    const hex = (primary.color || "#F4F1EA").replace("#", "");
    const simpleUrl = `https://cdn.simpleicons.org/${primary.simpleIcon}/${hex}`;
    const svg = await tryFetchSvg(simpleUrl);
    if (svg) {
      fs.writeFileSync(localFile, svg, "utf-8");
      return {
        normalizedSlug: slug,
        matchedLabel: primary.label,
        logoUrl: publicUrl,
        logoSource: "simpleicons",
        cached: false,
      };
    }
  }

  return {
    normalizedSlug: slug,
    matchedLabel: skillName.trim(),
    logoUrl: "",
    logoSource: "fallback",
    cached: false,
  };
}
