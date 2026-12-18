import type { ProjectItem } from "@/lib/types";

interface ProjectBlueprintPreviewProps {
  project: ProjectItem;
  className?: string;
}

/**
 * Renders the uploaded Project Banner Image whenever present; otherwise displays a
 * clean architectural capability preview tailored to the finished build.
 */
export function ProjectBlueprintPreview({
  project,
  className = "",
}: ProjectBlueprintPreviewProps) {
  const customImage =
    project.coverImageUrl && !project.coverImageUrl.startsWith("/photos/")
      ? project.coverImageUrl
      : project.galleryImageUrls.find((u) => !u.startsWith("/photos/")) || "";

  if (customImage) {
    return (
      <img
        src={customImage}
        alt={`${project.title} banner`}
        width={960}
        height={600}
        className={`aspect-[16/10] w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] ${className}`}
      />
    );
  }

  const stack = project.technologies.slice(0, 4);
  const areas = project.keyAreas.slice(0, 3);
  const slug = project.slug;

  const pipelineNodes =
    slug === "guardian-ai"
      ? ["Runtime Logs", "Git Diff Agent", "Docker Verify"]
      : slug === "kurinji-explorer"
        ? ["Flower Frame", "PyTorch Vision", "Botanical Info"]
        : slug.includes("document")
          ? ["Document Parse", "pgvector Index", "RAG Synthesis"]
          : stack.length >= 3
            ? stack.slice(0, 3)
            : ["Ingestion", "Core Engine", "API Interface"];

  return (
    <div
      className={`relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#0B0B0D] p-5 transition-colors group-hover:bg-[#101116] ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 82% 20%, rgba(209,35,43,0.28), transparent 55%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
          {project.category || "Applied AI"}
        </span>
        <span className="shrink-0 whitespace-nowrap rounded border border-[#262830] bg-[#141519] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#A6A39B]">
          {project.projectStatus}
        </span>
      </div>

      {/* Clean Architecture Flow */}
      <div className="relative z-10 my-auto flex flex-col gap-1.5 py-1.5">
        {pipelineNodes.map((label, idx) => (
          <div
            key={label}
            className="flex items-center justify-between gap-2 rounded-lg border border-[#3A3D48] bg-[#141519]/95 px-3 py-1.5 transition-colors group-hover:border-[#D1232B]/70"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="font-mono-tech shrink-0 text-[10px] font-semibold text-[#FF6B70]">
                0{idx + 1}
              </span>
              <span className="truncate text-xs font-semibold text-[#F4F1EA]">
                {label}
              </span>
            </div>
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D1232B]/75"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#262830] pt-2.5">
        <span className="truncate font-mono-tech text-[10px] text-[#8A8780]">
          {areas.join(" · ") || stack.join(" · ")}
        </span>
        <span className="shrink-0 font-mono-tech text-[10px] font-semibold text-[#FF6B70] transition-transform duration-300 group-hover:translate-x-0.5">
          View Details -&gt;
        </span>
      </div>
    </div>
  );
}
