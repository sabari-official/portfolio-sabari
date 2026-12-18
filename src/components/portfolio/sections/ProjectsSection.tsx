"use client";

import Link from "next/link";
import type { ProfileContent, ProjectItem, SiteMetadata } from "@/lib/types";
import { PortraitStage } from "../motion/PortraitStage";
import { ProjectBlueprintPreview } from "../shared/ProjectBlueprintPreview";

interface ProjectsSectionProps {
  profile: ProfileContent;
  metadata?: SiteMetadata;
  mainProjects: ProjectItem[];
  totalWorkCount: number;
}

export function ProjectsSection({
  profile,
  metadata,
  mainProjects,
  totalWorkCount,
}: ProjectsSectionProps) {
  const projectsPhoto = profile.projectsPhotoPath || "/photos/about-thoughtful.webp";
  const kicker = metadata?.projectsKicker || "01 / Selected Work";
  const heading = metadata?.projectsHeading || "Engineered Systems";
  const summary =
    metadata?.projectsSummary ||
    "Applied AI agents, retrieval architectures, and computer vision pipelines engineered from research through production.";
  const featuredDomains = Array.from(
    new Set(mainProjects.map((p) => p.category || "Applied AI"))
  ).slice(0, 3);

  return (
    <section
      id="projects"
      className="scroll-mt-14 border-b border-[#262830] py-16 md:scroll-mt-[72px] md:py-24"
    >
      <div className="studio-container">
        {/* Desktop & Tablet: Vertical Projects on LEFT · Swapped Standing Portrait on RIGHT (Iris Wipe Entry) */}
        <div className="hidden items-start gap-12 md:grid md:grid-cols-12">
          <div className="min-w-0 md:col-span-8">
            <div className="flex flex-col gap-8">
              {mainProjects.map((project) => (
                <article
                  key={project.id}
                  id={`main-proj-${project.slug}`}
                  data-project-reveal
                  className="grid scroll-mt-24 items-center gap-6 rounded-2xl border border-[#262830] bg-[#141519]/65 p-7 lg:grid-cols-12 lg:gap-8"
                >
                  <div className="min-w-0 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono-tech text-xs font-semibold text-[#FF6B70]">
                        {project.indexLabel} · {project.category || "Applied AI"}
                      </span>
                      <span className="rounded border border-[#262830] bg-[#0B0B0D] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#A6A39B]">
                        {project.projectStatus}
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#F4F1EA]">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#FF6B70]">
                      {project.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6A39B]">
                      {project.shortDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-[#262830] bg-[#0B0B0D] px-2.5 py-1 font-mono-tech text-xs text-[#F4F1EA]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex min-h-[44px] items-center rounded-lg bg-[#D1232B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B81D24]"
                      >
                        Open Project
                      </Link>
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex min-h-[44px] items-center rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-4 py-2.5 font-mono-tech text-xs text-[#F4F1EA] hover:border-[#FF6B70]"
                        >
                          GitHub
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex min-h-[44px] items-center rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-4 py-2.5 font-mono-tech text-xs text-[#38B87C] hover:border-[#38B87C]"
                        >
                          Live Demo
                        </a>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/projects/${project.slug}`}
                    className="group relative block min-w-0 overflow-hidden rounded-xl border border-[#262830] bg-[#0B0B0D] lg:col-span-5"
                  >
                    <ProjectBlueprintPreview project={project} />
                  </Link>
                </article>
              ))}
            </div>
          </div>

          {/* Sticky Right Portrait Command Dock (alternating side opposite Skills Left) */}
          <aside className="sticky top-24 min-w-0 md:col-span-4">
            <div className="relative z-20 -mb-[2px] flex justify-center">
              <PortraitStage
                src={projectsPhoto}
                alt="Sabarivasan presenting selected projects"
                width={815}
                height={1382}
                focalPosition="50% 100%"
                revealDirection="iris-wipe"
                maskBottom={false}
                className="h-[340px] w-[240px] lg:h-[385px] lg:w-[270px]"
              />
            </div>

            <div className="relative z-10 overflow-hidden rounded-2xl border border-[#262830] border-t-2 border-t-[#D1232B] bg-[#141519] p-6 shadow-[0_-14px_30px_rgba(209,35,43,0.16)]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#FF6B70]">
                  {kicker}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38B87C]/35 bg-[#38B87C]/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38B87C]" aria-hidden="true" />
                  {mainProjects.length} Active
                </span>
              </div>

              <h2 className="font-display mt-2 text-2xl font-bold leading-tight tracking-tight text-[#F4F1EA] lg:text-[1.75rem]">
                {heading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A6A39B]">
                {summary}
              </p>

              {featuredDomains.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#222530] pt-3.5">
                  {featuredDomains.map((domain) => (
                    <span
                      key={domain}
                      className="rounded-md border border-[#262830] bg-[#0B0B0D] px-2 py-0.5 font-mono-tech text-[10px] text-[#C2BFB8]"
                    >
                      {domain}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5">
                <Link
                  href="/projects"
                  className="inline-flex min-h-[46px] w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(209,35,43,0.3)] transition-all hover:from-[#E52B34]"
                >
                  <span>View All Projects ({totalWorkCount})</span>
                  <span aria-hidden="true">-&gt;</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile View (< 768px): Enhanced editorial stacked deck (NO personal portrait on mobile Projects) */}
        <div className="flex flex-col gap-5 md:hidden">
          <div className="flex items-end justify-between gap-3 rounded-2xl border border-[#262830] border-l-2 border-l-[#D1232B] bg-[#141519] px-4 py-4">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#FF6B70]">
                {kicker}
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F4F1EA]">
                {heading}
              </h2>
            </div>
            <span className="rounded-full border border-[#2D303B] bg-[#0B0B0D] px-2.5 py-1 font-mono-tech text-[10px] text-[#A6A39B]">
              {mainProjects.length} Featured
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {mainProjects.map((project) => (
              <article
                key={project.id}
                data-project-reveal
                className="flex flex-col gap-3.5 rounded-2xl border border-[#262830] bg-[#141519]/85 p-4 shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="group overflow-hidden rounded-xl border border-[#262830] bg-[#0B0B0D]"
                >
                  <ProjectBlueprintPreview project={project} />
                </Link>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-[11px] font-semibold text-[#FF6B70]">
                    {project.indexLabel} · {project.category || "Applied AI"}
                  </span>
                  <span className="rounded-full border border-[#38B87C]/35 bg-[#38B87C]/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
                    {project.projectStatus}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold leading-snug text-[#F4F1EA]">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A6A39B]">
                    {project.shortDescription}
                  </p>
                </div>
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[#262830] bg-[#0B0B0D] px-2 py-0.5 font-mono-tech text-[10px] text-[#E6E3DC]"
                      >
                        {t}
                      </span>
                    ))}
                    {project.technologies.length > 4 && (
                      <span className="rounded-md border border-[#262830] bg-[#0B0B0D] px-2 py-0.5 font-mono-tech text-[10px] text-[#8A8780]">
                        +{project.technologies.length - 4}
                      </span>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 border-t border-[#222530] pt-3">
                  <Link
                    href={`/projects/${project.slug}`}
                    className={`inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#D1232B] px-3 py-2 text-xs font-semibold text-white ${
                      !project.githubUrl && !project.liveUrl ? "col-span-2" : ""
                    }`}
                  >
                    Open Project -&gt;
                  </Link>
                  {(project.githubUrl || project.liveUrl) && (
                    <a
                      href={project.githubUrl || project.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#3A3D48] bg-[#0B0B0D] px-3 py-2 font-mono-tech text-xs text-[#F4F1EA]"
                    >
                      {project.githubUrl ? "GitHub ->" : "Live Demo ->"}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          <Link
            href="/projects"
            className="inline-flex min-h-[48px] items-center justify-between rounded-xl border border-[#D1232B]/60 bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(209,35,43,0.3)]"
          >
            <span>View All Projects ({totalWorkCount})</span>
            <span aria-hidden="true">-&gt;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
