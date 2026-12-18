import { describe, expect, it } from "vitest";
import Database from "better-sqlite3";
import { hashPassword, verifyPassword } from "@/lib/auth/crypto";
import { checkRateLimit, clearRateLimit } from "@/lib/auth/rate-limit";
import { isStudioDisabled } from "@/lib/data/public-snapshot";
import { initSchema } from "@/lib/db";
import { normalizeSkillName, resolveLogoCandidates } from "@/lib/tech-logos/aliases";
import { sanitizeSvg } from "@/lib/tech-logos/fetcher";
import {
  contactSubmissionSchema,
  projectSchema,
  skillSchema,
} from "@/lib/validation/schemas";

describe("Security & Crypto", () => {
  it("hashes and verifies passwords with scrypt timing-safe check", () => {
    const hash = hashPassword("CorrectHorseBatteryStaple!9");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("CorrectHorseBatteryStaple!9", hash)).toBe(true);
    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("enforces sliding-window rate limits and clears cleanly", () => {
    const db = new Database(":memory:");
    initSchema(db);
    expect(checkRateLimit(db, "ip:test", 3, 60).allowed).toBe(true);
    expect(checkRateLimit(db, "ip:test", 3, 60).allowed).toBe(true);
    expect(checkRateLimit(db, "ip:test", 3, 60).allowed).toBe(true);
    const fourth = checkRateLimit(db, "ip:test", 3, 60);
    expect(fourth.allowed).toBe(false);
    expect(fourth.retryAfterSeconds).toBeGreaterThan(0);

    clearRateLimit(db, "ip:test");
    expect(checkRateLimit(db, "ip:test", 3, 60).allowed).toBe(true);
    db.close();
  });

  it("sanitizes uploaded SVGs by stripping scripts and inline handlers", () => {
    const dirty =
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>evil()</script><path d="M0 0h10v10H0z"/></svg>';
    const clean = sanitizeSvg(dirty);
    expect(clean).not.toBeNull();
    expect(clean?.toLowerCase()).not.toContain("<script");
    expect(clean?.toLowerCase()).not.toContain("onload");
    expect(clean).toContain("<path");
  });
});

describe("Tech Logo Aliases & Normalization", () => {
  it("normalizes names and maps tech & social aliases accurately", () => {
    expect(normalizeSkillName("Next.js")).toBe("nextjs");
    expect(normalizeSkillName("Scikit-learn")).toBe("scikitlearn");
    const pg = resolveLogoCandidates("pgvector")[0];
    expect(pg.slug).toBe("pgvector");
    expect(pg.simpleIcon).toBe("postgresql");
    expect(resolveLogoCandidates("WhatsApp")[0].simpleIcon).toBe("whatsapp");
    expect(resolveLogoCandidates("Reddit")[0].simpleIcon).toBe("reddit");
  });

  it("allows custom skill categories in schema", () => {
    const ok = skillSchema.safeParse({
      name: "LangGraph",
      category: "Agentic Orchestration",
      description: "",
      logoUrl: "",
      logoSource: "fallback",
      isFeatured: true,
      isVisible: true,
      displayOrder: 1,
    });
    expect(ok.success).toBe(true);
  });
});

describe("Content Zod Validation", () => {
  it("rejects javascript: URLs and malformed slugs in projects", () => {
    const bad = projectSchema.safeParse({
      slug: "Bad Slug!",
      indexLabel: "01",
      title: "Test",
      subtitle: "",
      shortDescription: "Valid description",
      problemStatement: "",
      proposedSolution: "",
      features: [],
      keyAreas: [],
      technologies: [],
      architectureSummary: "",
      implementationDetails: "",
      coverImageUrl: "javascript:alert(1)",
      galleryImageUrls: [],
      videoUrl: "",
      githubUrl: "",
      liveUrl: "",
      projectStatus: "Live",
      personalContribution: "",
      challenges: [],
      learnings: [],
      timeline: "",
      isFeatured: true,
      isVisible: true,
      displayOrder: 1,
    });
    expect(bad.success).toBe(false);
  });

  it("rejects contact submissions that trip the honeypot", () => {
    const spam = contactSubmissionSchema.safeParse({
      name: "Bot",
      email: "bot@example.com",
      subject: "Hello",
      message: "This is a test spam submission message.",
      companyWebsite: "http://spam.example",
    });
    expect(spam.success).toBe(false);
  });

  it("disables Studio by default and on Vercel, enabling only when ENABLE_STUDIO=true locally", () => {
    const prevEnable = process.env.ENABLE_STUDIO;
    const prevDisable = process.env.DISABLE_STUDIO;
    const prevVercel = process.env.VERCEL;
    try {
      delete process.env.ENABLE_STUDIO;
      delete process.env.DISABLE_STUDIO;
      delete process.env.VERCEL;
      expect(isStudioDisabled()).toBe(true);

      process.env.ENABLE_STUDIO = "true";
      expect(isStudioDisabled()).toBe(false);

      process.env.VERCEL = "1";
      expect(isStudioDisabled()).toBe(true);
    } finally {
      if (prevEnable === undefined) delete process.env.ENABLE_STUDIO;
      else process.env.ENABLE_STUDIO = prevEnable;
      if (prevDisable === undefined) delete process.env.DISABLE_STUDIO;
      else process.env.DISABLE_STUDIO = prevDisable;
      if (prevVercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prevVercel;
    }
  });
});
