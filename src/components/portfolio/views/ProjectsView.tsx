"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PortfolioSnapshot, ProjectItem } from "@/lib/types";
import { usePortfolioSnapshot } from "../layout/LivePortfolioShell";
import { ProjectBlueprintPreview } from "../shared/ProjectBlueprintPreview";

interface ProjectsViewProps {
  snapshot?: PortfolioSnapshot;
}

function ProjectArtwork({ project, priority = false }: { project: ProjectItem; priority?: boolean }) {
  const hasImage = Boolean(project.coverImageUrl) && !project.coverImageUrl.startsWith("/photos/");

  return hasImage ? (
    <img
      src={project.coverImageUrl}
      alt={`${project.title} project preview`}
      width={1280}
      height={800}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
    />
  ) : (
    <div className="h-full w-full p-3 sm:p-5">
      <ProjectBlueprintPreview project={project} />
    </div>
  );
}

export function ProjectsView({ snapshot }: ProjectsViewProps) {
  const liveSnapshot = usePortfolioSnapshot();
  const activeSnapshot = snapshot ?? liveSnapshot;
  const { projects } = activeSnapshot;
  const [selectedSlug, setSelectedSlug] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const visibleProjects = useMemo(
    () => projects.filter((project) => project.isVisible),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return visibleProjects;
    return visibleProjects.filter((project) =>
      [project.title, project.subtitle, project.shortDescription, project.category, ...project.technologies]
        .some((value) => value?.toLowerCase().includes(query))
    );
  }, [visibleProjects, searchQuery]);

  const selectedProject =
    filteredProjects.find((project) => project.slug === selectedSlug) ?? filteredProjects[0];
  const selectedIndex = selectedProject
    ? filteredProjects.findIndex((project) => project.slug === selectedProject.slug)
    : -1;

  const moveSelection = (direction: -1 | 1) => {
    if (filteredProjects.length < 2 || selectedIndex < 0) return;
    const nextIndex = (selectedIndex + direction + filteredProjects.length) % filteredProjects.length;
    setSelectedSlug(filteredProjects[nextIndex].slug);
  };

  return (
    <main className="studio-container min-w-0 py-7 sm:py-12 lg:py-16">
      <div className="mb-7 flex min-w-0 items-center justify-between gap-3 border-b border-[#262830] pb-4 sm:mb-10 sm:pb-5">
        <Link
          href="/#projects"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#30333D] bg-[#111216] px-3.5 font-mono-tech text-[11px] text-[#D4D0C8] transition-colors hover:border-[#D1232B] hover:text-white sm:px-4 sm:text-xs"
        >
          <span aria-hidden="true" className="text-[#FF6B70]">←</span>
          <span>Portfolio</span>
        </Link>
        <p className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#777983] sm:text-[10px] sm:tracking-[0.22em]">
          Applied AI <span className="text-[#D1232B]">/</span> Selected builds
        </p>
      </div>

      <header className="mb-7 grid min-w-0 gap-5 sm:mb-9 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-8">
        <div className="min-w-0">
          <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF6B70] sm:text-[11px]">
            Project index · {String(visibleProjects.length).padStart(2, "0")} builds
          </p>
          <h1 className="font-display mt-2 max-w-4xl text-[clamp(2rem,8vw,4.65rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-[#F4F1EA]">
            From signal to <span className="text-[#FF6B70]">working systems.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A6A39B] sm:mt-4 sm:text-base">
            {activeSnapshot.metadata.projectsSummary ||
              "Explore applied AI systems through their real constraints, architecture, and shipped outcomes."}
          </p>
        </div>

        <div className="flex min-w-0 items-center gap-3 lg:w-[340px] lg:flex-col lg:items-stretch">
          <label className="relative min-w-0 flex-1 lg:flex-none" htmlFor="projects-search">
            <span className="sr-only">Search projects</span>
            <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-tech text-sm text-[#FF6B70]">⌕</span>
            <input
              id="projects-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search the project index"
              className="min-h-12 w-full rounded-xl border border-[#30333D] bg-[#111216] pl-10 pr-3 text-sm text-[#F4F1EA] placeholder:text-[#737681] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1232B]"
            />
          </label>
          <p className="shrink-0 font-mono-tech text-[10px] text-[#777983] lg:text-right" aria-live="polite">
            {filteredProjects.length.toString().padStart(2, "0")} / {visibleProjects.length.toString().padStart(2, "0")} shown
          </p>
        </div>
      </header>

      {!selectedProject ? (
        <section className="rounded-2xl border border-[#30333D] bg-[#111216] px-5 py-12 text-center sm:py-16" aria-live="polite">
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">No matching builds</p>
          <h2 className="font-display mt-3 text-2xl font-bold text-[#F4F1EA]">Try another search.</h2>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-[#3A3D48] px-4 text-sm font-semibold text-[#E6E3DC] transition-colors hover:border-[#D1232B]"
          >
            Clear search
          </button>
        </section>
      ) : (
        <>
          <section
            className="relative grid min-w-0 overflow-hidden rounded-[1.4rem] border border-[#30333D] bg-[#111216] shadow-[0_28px_80px_rgba(0,0,0,0.32)] lg:grid-cols-2"
            aria-label="Selected project"
            aria-live="polite"
          >
            <div className="group relative order-1 min-h-[220px] overflow-hidden bg-[#090A0D] sm:min-h-[310px] lg:order-2 lg:min-h-[520px]">
              <ProjectArtwork project={selectedProject} priority />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090A0D]/75 via-transparent to-[#090A0D]/10" />
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#090A0D]/75 px-3 py-2 backdrop-blur-md sm:left-6 sm:top-6">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38B87C] shadow-[0_0_10px_rgba(56,184,124,.8)]" />
                <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-white sm:text-[10px]">
                  {selectedProject.projectStatus || "Selected build"}
                </span>
              </div>
              {filteredProjects.length > 1 && (
                <div className="absolute bottom-4 right-4 flex gap-2 sm:bottom-6 sm:right-6">
                  <button
                    type="button"
                    onClick={() => moveSelection(-1)}
                    aria-label="Show previous project"
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-[#090A0D]/70 text-lg text-white backdrop-blur-md transition-colors hover:border-[#FF6B70] hover:text-[#FF8A8E]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSelection(1)}
                    aria-label="Show next project"
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-[#090A0D]/70 text-lg text-white backdrop-blur-md transition-colors hover:border-[#FF6B70] hover:text-[#FF8A8E]"
                  >
                    →
                  </button>
                </div>
              )}
              <div className="absolute bottom-5 left-4 font-mono-tech text-[10px] text-white/75 sm:bottom-7 sm:left-6">
                BUILD {String(selectedIndex + 1).padStart(2, "0")} <span className="text-white/35">/</span> {String(filteredProjects.length).padStart(2, "0")}
              </div>
            </div>

            <div className="order-2 flex min-w-0 flex-col justify-center p-5 sm:p-8 lg:order-1 lg:p-10 xl:p-12">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#D1232B]/35 bg-[#D1232B]/10 px-3 py-1 font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#FF8A8E]">
                  {selectedProject.category || "Applied AI"}
                </span>
                {selectedProject.isFeatured && (
                  <span className="rounded-full border border-[#38B87C]/30 bg-[#38B87C]/10 px-3 py-1 font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#56D698]">
                    Featured
                  </span>
                )}
              </div>

              <p className="mt-5 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#777983]">
                Project {selectedProject.indexLabel}
              </p>
              <h2 className="font-display mt-2 break-words text-[clamp(1.7rem,6vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#F4F1EA]">
                {selectedProject.title}
              </h2>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#FF8A8E] sm:text-base">
                {selectedProject.subtitle}
              </p>
              <p className="mt-4 max-w-[58ch] text-sm leading-[1.8] text-[#A6A39B] sm:text-[15px]">
                {selectedProject.shortDescription}
              </p>

              {selectedProject.technologies.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2" aria-label="Technology stack">
                  {selectedProject.technologies.slice(0, 5).map((technology) => (
                    <span key={technology} className="rounded-lg border border-[#292C35] bg-[#0B0C0F] px-2.5 py-1.5 font-mono-tech text-[10px] text-[#D4D0C8]">
                      {technology}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/projects/${selectedProject.slug}`}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#D1232B] px-5 text-sm font-bold text-white transition-colors hover:bg-[#B81D24] sm:flex-none"
                >
                  Open project <span aria-hidden="true">↗</span>
                </Link>
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[#3A3D48] px-4 text-xs font-semibold text-[#E6E3DC] transition-colors hover:border-[#FF6B70] sm:flex-none"
                  >
                    Source code
                  </a>
                )}
              </div>
            </div>
          </section>

          <section className="mt-7 sm:mt-9" aria-label="Choose a project">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#777983]">Explore the index</p>
                <h2 className="font-display mt-1 text-lg font-semibold text-[#F4F1EA] sm:text-xl">Choose a build</h2>
              </div>
              <span className="font-mono-tech text-[9px] text-[#777983]">Tap a card to preview</span>
            </div>
            <div className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
              {filteredProjects.map((project, index) => {
                const isSelected = project.slug === selectedProject.slug;
                return (
                  <button
                    key={project.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSlug(project.slug)}
                    className={`group flex min-h-[86px] w-[78vw] max-w-[300px] shrink-0 snap-start items-center gap-3 rounded-xl border p-2.5 text-left transition-colors sm:w-auto sm:max-w-none ${
                      isSelected
                        ? "border-[#D1232B] bg-[#171216]"
                        : "border-[#292C35] bg-[#101115] hover:border-[#555965]"
                    }`}
                  >
                    <span className="relative h-[62px] w-[76px] shrink-0 overflow-hidden rounded-lg border border-[#30333D] bg-[#090A0D]">
                      <ProjectArtwork project={project} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[9px] text-[#FF6B70]">{String(index + 1).padStart(2, "0")}</span>
                        <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-[#D1232B]" : "bg-[#474A55]"}`} />
                      </span>
                      <span className="mt-1 block truncate text-xs font-semibold text-[#F4F1EA]">{project.title}</span>
                      <span className="mt-1 block truncate font-mono-tech text-[9px] text-[#777983]">{project.category || "Applied AI"}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
