import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedPortfolio } from "@/data/portfolio";
import { getPublicPortfolioSnapshot, getPublicProjectBySlug, resolvePublicSiteUrl } from "@/lib/data/public-snapshot";
import { ProjectDetailView } from "@/components/portfolio/views/ProjectDetailView";
import { serializeJsonLd } from "@/lib/seo";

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
  const { profile, metadata } = getPublicPortfolioSnapshot();
  const canonical = `${resolvePublicSiteUrl(metadata.canonicalUrl)}/projects/${project.slug}`;
  const title = `${project.title} — ${profile.name} | ${profile.roleTitle || "Applied AI Engineer"}`;
  return {
    title,
    description: project.shortDescription,
    keywords: [profile.name, project.category || "Applied AI", ...project.technologies],
    alternates: { canonical },
    openGraph: {
      title,
      description: project.shortDescription,
      type: "article",
      url: canonical,
      ...(project.coverImageUrl ? { images: [{ url: project.coverImageUrl, alt: `${project.title} project banner` }] } : {}),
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
  const { profile, metadata } = getPublicPortfolioSnapshot();
  const siteUrl = resolvePublicSiteUrl(metadata.canonicalUrl);
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${siteUrl}/projects/${project.slug}#project`,
    name: project.title,
    description: project.shortDescription,
    url: `${siteUrl}/projects/${project.slug}`,
    creator: { "@id": `${siteUrl}/#person` },
    about: [project.category, ...project.technologies].filter(Boolean),
    ...(project.coverImageUrl
      ? { image: new URL(project.coverImageUrl, siteUrl).toString() }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(projectJsonLd) }}
      />
      <ProjectDetailView project={project} />
    </>
  );
}
