import type { Metadata } from "next";
import { ProjectsView } from "@/components/portfolio/views/ProjectsView";
import { getPublicPortfolioSnapshot, resolvePublicSiteUrl } from "@/lib/data/public-snapshot";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, metadata } = getPublicPortfolioSnapshot();
  const title = `Applied AI Projects | ${profile.name}`;
  const description = metadata.projectsSummary || `Explore ${profile.name}'s applied AI, multi-agent, retrieval, and computer vision projects.`;
  const url = `${resolvePublicSiteUrl(metadata.canonicalUrl)}/projects`;
  return {
    title,
    description,
    keywords: metadata.seoKeywords,
    alternates: { canonical: url },
    openGraph: { title, description, type: "website", url },
  };
}

export default function ProjectsArchivePage() {
  return <ProjectsView />;
}
