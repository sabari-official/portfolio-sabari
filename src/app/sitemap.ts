import type { MetadataRoute } from "next";
import { getPublicPortfolioSnapshot, resolvePublicSiteUrl } from "@/lib/data/public-snapshot";

export default function sitemap(): MetadataRoute.Sitemap {
  const snap = getPublicPortfolioSnapshot();
  const baseUrl = resolvePublicSiteUrl();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
  ];

  for (const project of snap.projects.filter((p) => p.isVisible)) {
    entries.push({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: project.updatedAt ? new Date(project.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
