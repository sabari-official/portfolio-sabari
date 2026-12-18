import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedPortfolio } from "@/data/portfolio";
import { getPublicPortfolioSnapshot, getPublicProjectBySlug } from "@/lib/data/public-snapshot";
import { ProjectDetailView } from "@/components/portfolio/views/ProjectDetailView";

export function generateStaticParams() {
  return publishedPortfolio.projects
    .filter((p) => p.isVisible)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublicProjectBySlug(slug);
  if (!project) return {};
  const { profile } = getPublicPortfolioSnapshot();
  return {
    title: `${project.title} — ${profile.name} | ${profile.roleTitle || "Applied AI Engineer"}`,
    description: project.shortDescription,
    keywords: [project.category || "Applied AI", ...project.technologies],
    openGraph: {
      title: `${project.title} — ${profile.name}`,
      description: project.shortDescription,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getPublicProjectBySlug(slug);
  if (!project) notFound();

  return <ProjectDetailView project={project} />;
}
