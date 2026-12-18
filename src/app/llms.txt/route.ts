import { NextResponse } from "next/server";
import { getPublicPortfolioSnapshot, resolvePublicSiteUrl } from "@/lib/data/public-snapshot";

export async function GET() {
  const snap = getPublicPortfolioSnapshot();
  const { profile, projects, skills, experiences, contact, metadata } = snap;
  const baseUrl = resolvePublicSiteUrl(metadata.canonicalUrl);

  const lines: string[] = [
    `# ${profile.name} — ${profile.roleTitle || "Applied AI engineer"}`,
    "",
    `> ${metadata.aiSummary || metadata.metaDescription}`,
    "",
    "## Profile URLs",
    `- Profile: ${baseUrl}/about`,
    `- Projects index: ${baseUrl}/projects`,
    "",
    "## AEO & GEO (AI SEO Keywords & Entities)",
    ...(metadata.aiTopics || []).map((t) => `- ${t}`),
    "",
    "## SEO Keywords",
    ...(metadata.seoKeywords?.length ? [`- ${metadata.seoKeywords.join(", ")}`] : []),
    "",
    "## Engineering Narrative",
    profile.aboutHeadline,
    ...profile.aboutParagraphs,
    "",
    "## Shipped Projects",
    ...projects
      .filter((p) => p.isVisible)
      .map(
        (p) =>
          `- **${p.title}** (${p.category || "Applied AI"} · ${p.projectStatus}): ${p.shortDescription} | Details: ${baseUrl}/projects/${p.slug} | Stack: ${p.technologies.join(", ")}${p.githubUrl ? ` | GitHub: ${p.githubUrl}` : ""}${p.liveUrl ? ` | Live: ${p.liveUrl}` : ""}`
      ),
    "",
    "## Technical Stack",
    ...Array.from(
      skills
        .filter((s) => s.isVisible)
        .reduce((acc, s) => {
          const list = acc.get(s.category) || [];
          list.push(s.name);
          acc.set(s.category, list);
          return acc;
        }, new Map<string, string[]>())
    ).map(([cat, list]) => `- **${cat}**: ${list.join(", ")}`),
    "",
    "## Experience",
    ...experiences
      .filter((e) => e.isVisible)
      .map((e) => `- ${e.role} at ${e.organization} (${e.location}, ${e.period}): ${e.description}`),
    "",
    "## Contact",
    `- Email: ${contact.email}`,
    ...(contact.otherLinks || []).map((l) => `- ${l.platform}: ${l.url}`),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
