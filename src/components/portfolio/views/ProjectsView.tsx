"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PortfolioSnapshot } from "@/lib/types";
import { usePortfolioSnapshot } from "../layout/LivePortfolioShell";
import { PortraitStage } from "../motion/PortraitStage";
import { ProjectBlueprintPreview } from "../shared/ProjectBlueprintPreview";

interface ProjectsViewProps {
  snapshot?: PortfolioSnapshot;
}

export function ProjectsView({ snapshot }: ProjectsViewProps) {
  const liveSnapshot = usePortfolioSnapshot();
  const activeSnapshot = snapshot ?? liveSnapshot;
  const { profile, projects } = activeSnapshot;

  const [domainFilter, setDomainFilter] = useState<string>("All");
  const [techFilter, setTechFilter] = useState<string>("All");

  const visibleProjects = useMemo(
    () => projects.filter((p) => p.isVisible),
    [projects]
  );

  const allDomains = useMemo(() => {
    const set = new Set<string>();
    for (const p of visibleProjects) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [visibleProjects]);

  const allTechs = useMemo(() => {
    const set = new Set<string>();
    for (const p of visibleProjects) {
      for (const t of p.technologies) set.add(t);
    }
    return Array.from(set);
  }, [visibleProjects]);

  const filteredProjects = useMemo(() => {
    return visibleProjects.filter((p) => {
      const domainOk = domainFilter === "All" || (p.category || "Applied AI") === domainFilter;
      const techOk = techFilter === "All" || p.technologies.includes(techFilter);
      return domainOk && techOk;
    });
  }, [visibleProjects, domainFilter, techFilter]);

  return (
    <div className="studio-container min-w-0 py-12 lg:py-20">
      {/* Top breadcrumb & archive summary */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#262830] pb-6">
        <Link
          href="/#projects"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-[#262830] bg-[#141519] px-4 py-2 font-mono-tech text-xs text-[#A6A39B] transition-colors hover:border-[#3A3D48] hover:text-[#F4F1EA]"
        >
          &lt;- Back to Main Page
        </Link>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#262830] bg-[#141519] px-4 py-2.5 font-mono-tech text-xs text-[#F4F1EA]">
          <span className="h-2 w-2 rounded-full bg-[#D1232B]" aria-hidden="true" />
          <span>All Projects ({visibleProjects.length})</span>
        </div>
      </div>

      {/* Sticky-Left Index & Portrait + Vertical Scrolling Right Archive */}
      <div className="grid min-w-0 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-4">
          <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
            Complete Archive
          </p>
          <h1 className="font-display mt-2 break-words text-[clamp(1.65rem,4.5vw,2.75rem)] font-extrabold leading-tight tracking-tight text-[#F4F1EA]">
            Projects Directory
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6A39B]">
            Vertical index of every project built, including main-page selections and additional repository builds.
          </p>

          <div className="mt-6 hidden lg:block">
            <PortraitStage
              src={profile.projectsPhotoPath || "/photos/about-thoughtful.webp"}
              alt="Sabarivasan presenting selected engineering work"
              width={815}
              height={1382}
              priority
              focalPosition="50% 100%"
              revealDirection="iris-wipe"
              maskBottom={false}
              className="h-[320px] w-full max-w-[230px]"
            />
          </div>

          {allDomains.length > 0 && (
            <div className="mt-6 border-t border-[#262830] pt-5">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8A8780]">
                Filter by Domain
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDomainFilter("All")}
                  className={`min-h-[38px] rounded-lg border px-3 py-1 font-mono-tech text-xs transition-colors ${
                    domainFilter === "All"
                      ? "border-[#D1232B] bg-[#D1232B]/15 text-[#FF6B70]"
                      : "border-[#262830] text-[#A6A39B] hover:text-[#F4F1EA]"
                  }`}
                >
                  All Domains
                </button>
                {allDomains.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDomainFilter(d)}
                    className={`min-h-[38px] rounded-lg border px-3 py-1 font-mono-tech text-xs transition-colors ${
                      domainFilter === d
                        ? "border-[#D1232B] bg-[#D1232B]/15 text-[#FF6B70]"
                        : "border-[#262830] text-[#A6A39B] hover:text-[#F4F1EA]"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-[#262830] pt-5">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8A8780]">
              Filter by Stack
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTechFilter("All")}
                className={`min-h-[38px] rounded-lg border px-3 py-1 font-mono-tech text-xs transition-colors ${
                  techFilter === "All"
                    ? "border-[#FF6B70] bg-[#141519] text-[#FF6B70]"
                    : "border-[#262830] text-[#A6A39B] hover:text-[#F4F1EA]"
                }`}
              >
                All
              </button>
              {allTechs.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTechFilter(t)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1 font-mono-tech text-xs transition-colors ${
                    techFilter === t
                      ? "border-[#FF6B70] bg-[#141519] text-[#FF6B70]"
                      : "border-[#262830] text-[#A6A39B] hover:text-[#F4F1EA]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Vertical Jump Ledger */}
          <ul className="mt-6 hidden flex-col border-t border-[#262830] lg:flex">
            {filteredProjects.map((item, idx) => (
              <li key={item.id} className="border-b border-[#262830]">
                <a
                  href={`#archive-${item.slug}`}
                  className="flex min-h-[42px] items-center justify-between gap-2 py-2 text-xs text-[#A6A39B] transition-colors hover:text-[#FF6B70]"
                >
                  <span className="truncate font-medium text-[#F4F1EA]">
                    <span className="font-mono-tech mr-2 text-[11px] text-[#FF6B70]">
                      {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                    </span>
                    {item.title}
                  </span>
                  {item.isFeatured && (
                    <span className="shrink-0 font-mono-tech text-[10px] text-[#38B87C]">
                      Main
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Vertical Scrolling Right Archive Column */}
        <div className="min-w-0 lg:col-span-8">
          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-[#262830] bg-[#141519] p-8 text-center">
              <p className="text-base font-semibold text-[#F4F1EA]">
                No projects match the selected technology filter
              </p>
              <button
                type="button"
                onClick={() => setTechFilter("All")}
                className="mt-4 min-h-[44px] rounded-lg border border-[#3A3D48] px-4 py-2 text-sm text-[#FF6B70]"
              >
                Show all projects
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {filteredProjects.map((project) => {
                const previewImg =
                  project.coverImageUrl ||
                  project.galleryImageUrls[0] ||
                  "/photos/about-thoughtful.webp";
                return (
                  <article
                    key={project.id}
                    id={`archive-${project.slug}`}
                    className="grid min-w-0 scroll-mt-24 items-center gap-6 rounded-2xl border border-[#262830] bg-[#141519]/65 p-5 sm:p-8 lg:grid-cols-12 lg:gap-8"
                  >
                    <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono-tech text-xs font-semibold text-[#FF6B70]">
                          Project // {project.indexLabel}
                        </span>
                        <span className="rounded border border-[#262830] bg-[#0B0B0D] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#A6A39B]">
                          {project.projectStatus}
                        </span>
                        {project.isFeatured && (
                          <span className="rounded border border-[#38B87C]/40 bg-[#38B87C]/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
                            Featured on Main Page
                          </span>
                        )}
                      </div>

                      <div>
                        <h2 className="font-display break-words text-2xl font-bold tracking-tight text-[#F4F1EA] sm:text-3xl">
                          {project.title}
                        </h2>
                        <p className="mt-1 text-sm font-medium text-[#FF6B70]">
                          {project.subtitle}
                        </p>
                      </div>

                      <p className="text-sm leading-relaxed text-[#A6A39B]">
                        {project.shortDescription}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-[#262830] bg-[#0B0B0D] px-2.5 py-1 font-mono-tech text-xs text-[#F4F1EA]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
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
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-4 py-2.5 font-mono-tech text-xs text-[#F4F1EA] hover:border-[#FF6B70] hover:text-[#FF6B70]"
                          >
                            GitHub Repo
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
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
