import Link from "next/link";
import { resolveLogoCandidates } from "@/lib/tech-logos/aliases";
import type { ProjectItem } from "@/lib/types";
import { TechLogoBadge } from "../shared/TechLogoBadge";

interface ProjectDetailViewProps {
  project: ProjectItem;
}

const KNOWN_LOCAL_LOGOS = new Set([
  "css3",
  "docker",
  "express",
  "fastapi",
  "flask",
  "git",
  "github",
  "githubactions",
  "html5",
  "huggingface",
  "java",
  "javascript",
  "langchain",
  "linux",
  "mongodb",
  "mysql",
  "nextdotjs",
  "nodedotjs",
  "numpy",
  "opencv",
  "pandas",
  "postgresql",
  "python",
  "pytorch",
  "react",
  "redis",
  "scikitlearn",
  "sql",
  "supabase",
  "tailwindcss",
  "tensorflow",
  "typescript",
]);

function resolveProjectTechLogo(name: string): string {
  const cand = resolveLogoCandidates(name)[0];
  if (cand && KNOWN_LOCAL_LOGOS.has(cand.slug)) {
    return `/uploads/tech-logos/${cand.slug}.svg`;
  }
  return "";
}

/**
 * Elevated Project Specification & System Showcase View (/projects/[slug]).
 * Layered architectural framing with studio rim lighting, banner/pipeline stage,
 * stack icons, problem-to-solution comparison bridge, and sticky execution rail.
 */
export function ProjectDetailView({ project }: ProjectDetailViewProps) {
  const hasBanner =
    Boolean(project.coverImageUrl) && !project.coverImageUrl.startsWith("/photos/");

  const pipelineStages =
    project.keyAreas.length > 0
      ? project.keyAreas.slice(0, 4)
      : project.features.slice(0, 4);
  const hasContext = Boolean(project.problemStatement || project.proposedSolution);
  const hasNotes = Boolean(
    project.personalContribution || project.challenges.length || project.learnings.length
  );
  const hasVisuals = Boolean(project.galleryImageUrls.length || project.videoUrl);

  return (
    <article className="relative overflow-x-clip py-7 sm:py-10 lg:py-20">
      {/* Subtle Ambient Architectural Backlight */}
      <div
        aria-hidden="true"
        className="rim-aura pointer-events-none fixed inset-0 z-0 opacity-65"
      />

      <div className="studio-container relative z-10 min-w-0">
        {/* Top Action & Return Strip */}
        <div className="mb-6 grid min-w-0 gap-3 border-b border-[#262830] pb-4 sm:mb-8 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:pb-6">
          <Link
            href="/projects"
            className="inline-flex min-h-10 w-fit items-center gap-2 rounded-lg border border-[#262830] bg-[#141519]/90 px-3.5 py-2 font-mono-tech text-[11px] text-[#C2BFB8] transition-colors hover:border-[#D1232B] hover:text-[#F4F1EA] sm:min-h-[44px] sm:px-4 sm:text-xs"
          >
            <span aria-hidden="true" className="text-[#FF6B70]">←</span>
            <span>All projects</span>
          </Link>

          <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(135px,1fr))] gap-2 sm:flex sm:items-center sm:gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-[#3A3D48] bg-[#141519] px-2.5 py-2 text-[11px] font-semibold text-[#F4F1EA] transition-colors hover:border-[#FF6B70] sm:min-h-[44px] sm:px-4 sm:text-xs"
              >
                <TechLogoBadge
                  name="GitHub"
                  logoUrl="/uploads/tech-logos/github.svg"
                  size="sm"
                />
                <span className="truncate">GitHub</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="hero-cyber-clip inline-flex min-h-11 min-w-0 items-center justify-center gap-2 bg-[#D1232B] px-2.5 py-2 text-[11px] font-semibold text-white shadow-[0_8px_24px_rgba(209,35,43,0.28)] transition-colors hover:bg-[#B81D24] sm:min-h-[44px] sm:px-5 sm:text-xs"
              >
                <span className="truncate">Live demo</span>
                <span aria-hidden="true">-&gt;</span>
              </a>
            )}
          </div>
        </div>

        {/* Hero Showcase Stage */}
        <header id="project-overview" className="relative scroll-mt-24 overflow-hidden rounded-2xl border border-[#2D303B] border-t-2 border-t-[#D1232B] bg-gradient-to-br from-[#141519]/95 via-[#0E0F13]/95 to-[#0B0B0D] p-6 shadow-[0_28px_72px_rgba(0,0,0,0.65)] sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left Project Core Details */}
            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded border border-[#D1232B]/40 bg-[#D1232B]/12 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FF8A8E]">
                  {project.indexLabel} · {project.category || "Applied AI"}
                </span>
                <span className="rounded border border-[#262830] bg-[#0B0B0D] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#38B87C]">
                  {project.projectStatus}
                </span>
              </div>

              <h1 className="font-display mt-5 break-words text-[clamp(1.65rem,4.5vw,3.35rem)] font-extrabold leading-[1.04] tracking-tight text-[#F4F1EA]">
                {project.title}
              </h1>
              <p className="mt-2.5 text-base font-medium text-[#FF8A8E] sm:text-lg">
                {project.subtitle}
              </p>
              <p className="mt-4 max-w-[65ch] text-sm leading-[1.78] text-[#C2BFB8] sm:text-base">
                {project.shortDescription}
              </p>

              {/* Tech Stack with Authentic Brand Icons */}
              <div className="mt-6 flex flex-wrap gap-2 border-t border-[#262830] pt-6">
                {project.technologies.map((tech) => (
                  <div
                    key={tech}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#2D303B] bg-[#0B0B0D]/90 px-3 py-1.5"
                  >
                    <TechLogoBadge
                      name={tech}
                      logoUrl={resolveProjectTechLogo(tech)}
                      size="sm"
                    />
                    <span className="font-mono-tech text-xs text-[#F4F1EA]">{tech}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Visual Showcase: Uploaded Banner Image OR Architectural Signal Stack */}
            <div className="min-w-0 lg:col-span-5">
              {hasBanner ? (
                <div className="overflow-hidden rounded-xl border border-[#2D303B] bg-[#0B0B0D] shadow-2xl">
                  <img
                    src={project.coverImageUrl}
                    alt={`${project.title} banner`}
                    width={1280}
                    height={720}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-[#262830] bg-[#0B0B0D]/90 p-5 shadow-inner">
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#FF6B70]">
                    Core Pipeline Stages
                  </p>
                  <div className="mt-3.5 flex flex-col gap-2">
                    {pipelineStages.map((stage, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 rounded-lg border border-[#262830] bg-[#141519]/90 px-3.5 py-2.5"
                      >
                        <span className="font-mono-tech text-xs font-bold text-[#FF6B70]">
                          0{i + 1}
                        </span>
                        <span className="text-xs font-semibold text-[#F4F1EA] sm:text-sm">
                          {stage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <nav aria-label="On this project" className="no-scrollbar mt-5 flex gap-2 overflow-x-auto border-b border-[#262830] pb-4">
          <a href="#project-overview" className="min-h-10 shrink-0 rounded-full border border-[#3A3D48] px-4 py-2 font-mono-tech text-[11px] text-[#E6E3DC] hover:border-[#D1232B]">Overview</a>
          {hasContext && <a href="#project-context" className="min-h-10 shrink-0 rounded-full border border-[#3A3D48] px-4 py-2 font-mono-tech text-[11px] text-[#E6E3DC] hover:border-[#D1232B]">Problem &amp; solution</a>}
          {project.architectureSummary && <a href="#project-architecture" className="min-h-10 shrink-0 rounded-full border border-[#3A3D48] px-4 py-2 font-mono-tech text-[11px] text-[#E6E3DC] hover:border-[#D1232B]">Architecture</a>}
          {project.features.length > 0 && <a href="#project-capabilities" className="min-h-10 shrink-0 rounded-full border border-[#3A3D48] px-4 py-2 font-mono-tech text-[11px] text-[#E6E3DC] hover:border-[#D1232B]">Capabilities</a>}
          {hasNotes && <a href="#project-notes" className="min-h-10 shrink-0 rounded-full border border-[#3A3D48] px-4 py-2 font-mono-tech text-[11px] text-[#E6E3DC] hover:border-[#D1232B]">Engineering notes</a>}
          {hasVisuals && <a href="#project-visuals" className="min-h-10 shrink-0 rounded-full border border-[#3A3D48] px-4 py-2 font-mono-tech text-[11px] text-[#E6E3DC] hover:border-[#D1232B]">Visuals</a>}
        </nav>

        {/* Problem -> Implemented Solution Bridge */}
        {hasContext && (
          <div id="project-context" className="mt-10 grid min-w-0 scroll-mt-24 items-stretch gap-5 lg:grid-cols-11">
            {project.problemStatement && (
              <section className="min-w-0 rounded-2xl border border-[#262830] border-l-[3px] border-l-[#D1232B] bg-[#141519]/85 p-6 sm:p-8 lg:col-span-5">
                <h2 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                  Problem Addressed
                </h2>
                <p className="mt-3 text-sm leading-[1.75] text-[#C2BFB8] sm:text-base">
                  {project.problemStatement}
                </p>
              </section>
            )}

            <div className="hidden items-center justify-center lg:col-span-1 lg:flex" aria-hidden="true">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#3A3D48] bg-[#141519] font-mono-tech text-xs text-[#FF6B70]">
                -&gt;
              </div>
            </div>

            {project.proposedSolution && (
              <section className="min-w-0 rounded-2xl border border-[#262830] border-l-[3px] border-l-[#38B87C] bg-[#141519]/85 p-6 sm:p-8 lg:col-span-5">
                <h2 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#38B87C]">
                  Implemented Solution
                </h2>
                <p className="mt-3 text-sm leading-[1.75] text-[#C2BFB8] sm:text-base">
                  {project.proposedSolution}
                </p>
              </section>
            )}
          </div>
        )}

        {/* System Architecture Specification + Sticky Execution Notes */}
        <div className="mt-8 grid min-w-0 items-start gap-8 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            {project.architectureSummary && (
              <section id="project-architecture" className="min-w-0 scroll-mt-24 rounded-2xl border border-[#262830] bg-[#0B0B0D]/90 p-6 sm:p-8">
                <h2 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                  System Architecture &amp; Build
                </h2>
                <p className="mt-3.5 text-base leading-[1.8] text-[#F4F1EA]">
                  {project.architectureSummary}
                </p>
                {project.implementationDetails && (
                  <p className="mt-4 border-t border-[#262830] pt-4 text-sm leading-[1.75] text-[#A6A39B]">
                    {project.implementationDetails}
                  </p>
                )}
              </section>
            )}

            {project.features.length > 0 && (
              <section id="project-capabilities" className="min-w-0 scroll-mt-24 rounded-2xl border border-[#262830] bg-[#141519]/85 p-6 sm:p-8">
                <h2 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                  Shipped Capabilities
                </h2>
                <ul className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2">
                  {project.features.map((feat, i) => (
                    <li
                      key={i}
                      className="flex min-w-0 items-start gap-3 rounded-xl border border-[#262830] bg-[#0B0B0D] p-4 text-sm leading-relaxed text-[#E6E3DC]"
                    >
                      <span className="shrink-0 font-mono-tech text-xs font-bold text-[#FF6B70]">
                        0{i + 1}
                      </span>
                      <span className="min-w-0 break-words">{feat}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside id={hasNotes ? "project-notes" : undefined} className="flex min-w-0 scroll-mt-24 flex-col gap-5 lg:sticky lg:top-24 lg:col-span-5">
            {project.personalContribution && (
              <div className="rounded-2xl border border-[#262830] border-t-2 border-t-[#D1232B] bg-[#141519]/90 p-6">
                <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#FF6B70]">
                  My Contribution
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#C2BFB8]">
                  {project.personalContribution}
                </p>
              </div>
            )}

            {project.challenges.length > 0 && (
              <div className="rounded-2xl border border-[#262830] bg-[#141519]/85 p-6">
                <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#E09F3E]">
                  Engineering Challenges
                </h2>
                <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-[#A6A39B]">
                  {project.challenges.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E09F3E]" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.learnings.length > 0 && (
              <div className="rounded-2xl border border-[#262830] bg-[#141519]/85 p-6">
                <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#38B87C]">
                  Key Learnings
                </h2>
                <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-[#A6A39B]">
                  {project.learnings.map((l, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38B87C]" />
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {project.galleryImageUrls.length > 0 && (
          <section id="project-visuals" className="mt-10 scroll-mt-24">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#FF6B70]">
              Screenshots &amp; Visuals
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {project.galleryImageUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-[#262830] bg-[#141519]"
                >
                  <img
                    src={url}
                    alt={`${project.title} view ${idx + 1}`}
                    width={960}
                    height={600}
                    className="h-60 w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {project.videoUrl && (
          <section id={!project.galleryImageUrls.length ? "project-visuals" : undefined} className="mt-10 scroll-mt-24">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#FF6B70]">
              Demo Video
            </h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-[#262830] bg-black">
              <video
                src={project.videoUrl}
                controls
                className="max-h-[480px] w-full"
              />
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
