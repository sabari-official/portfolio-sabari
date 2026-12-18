"use client";

import { useMemo, useState } from "react";
import type { MediaAsset, ProjectItem } from "@/lib/types";

interface ProjectsManagerProps {
  projects: ProjectItem[];
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  onSelectPreviewProject: (slug: string) => void;
  onStatus: (msg: string) => void;
}

const DEFAULT_PROJECT_CATEGORIES = [
  "Agentic AI",
  "Computer Vision",
  "RAG & LLM Systems",
  "Full-Stack AI",
  "Applied ML",
];

const emptyProject = (order: number): Partial<ProjectItem> => ({
  slug: "",
  indexLabel: order < 10 ? `0${order}` : String(order),
  category: "Agentic AI",
  title: "",
  subtitle: "",
  shortDescription: "",
  problemStatement: "",
  proposedSolution: "",
  features: [],
  keyAreas: [],
  technologies: [],
  architectureSummary: "",
  implementationDetails: "",
  coverImageUrl: "",
  galleryImageUrls: [],
  videoUrl: "",
  githubUrl: "",
  liveUrl: "",
  projectStatus: "Completed",
  personalContribution: "",
  challenges: [],
  learnings: [],
  timeline: "",
  isFeatured: true,
  isVisible: true,
  displayOrder: order,
});

export function ProjectsManager({
  projects,
  media,
  onRefresh,
  onSelectPreviewProject,
  onStatus,
}: ProjectsManagerProps) {
  const [form, setForm] = useState<Partial<ProjectItem>>(
    emptyProject(projects.length + 1)
  );
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [saving, setSaving] = useState(false);

  const mainCount = projects.filter((p) => p.isFeatured).length;

  const allCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_PROJECT_CATEGORIES);
    for (const c of customCategories) set.add(c);
    for (const p of projects) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [customCategories, projects]);

  const handleAddCategory = () => {
    const trimmed = newCategoryInput.trim();
    if (!trimmed) return;
    if (!allCategories.includes(trimmed)) {
      setCustomCategories((prev) => [...prev, trimmed]);
    }
    setForm((prev) => ({ ...prev, category: trimmed }));
    setNewCategoryInput("");
    onStatus(`Added domain "${trimmed}" and selected it for this project.`);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "project");
      fd.append("altText", `${form.title || "Project"} banner`);
      const res = await fetch("/api/cms/media", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.asset) {
        setForm((prev) => ({ ...prev, coverImageUrl: data.asset.storagePath }));
        onStatus("Uploaded project banner image and assigned it.");
        await onRefresh();
      } else {
        onStatus(data.error || "Banner upload failed.");
      }
    } finally {
      setUploadingBanner(false);
    }
  };

  const toggleMainPage = async (p: ProjectItem) => {
    const next = !p.isFeatured;
    if (next && mainCount >= 4) {
      onStatus("Main page already has 4 projects selected. Uncheck one first.");
      return;
    }
    const res = await fetch("/api/cms/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, isFeatured: next }),
    });
    const data = await res.json();
    if (!res.ok) {
      onStatus(data.error || "Could not update main-page slot.");
      return;
    }
    onStatus(
      next
        ? `Added "${p.title}" to Main Page (${mainCount + 1}/4).`
        : `Moved "${p.title}" to archive (${Math.max(0, mainCount - 1)}/4).`
    );
    await onRefresh();
  };

  const loadForEdit = (p: ProjectItem) => {
    setForm({ ...p });
    onSelectPreviewProject(p.slug);
  };

  const duplicateProject = (p: ProjectItem) => {
    setForm({
      ...p,
      id: undefined,
      slug: `${p.slug}-copy`,
      title: `${p.title} (Copy)`,
      indexLabel: `0${projects.length + 1}`,
      displayOrder: projects.length + 1,
    });
    onStatus(`Duplicated "${p.title}" into editor. Update slug before saving.`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/cms/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        onStatus(data.error || "Failed to save project");
        return;
      }
      onStatus(`Saved finished project "${form.title}" to draft.`);
      if (form.slug) onSelectPreviewProject(form.slug);
      setForm(emptyProject(projects.length + 1));
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const res = await fetch(`/api/cms/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onStatus(`Deleted project "${title}" cleanly.`);
      await onRefresh();
    }
  };

  const projectMedia = media.filter(
    (m) => m.category === "project" || m.category === "general"
  );

  return (
    <div className="flex flex-col gap-5">
      {/* 01 // Main Showcase 4-Slot HUD + Domain Quick Creator */}
      <div className="studio-cyber-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF6B70]">
              01 · Showcase Radar &amp; Domains
            </p>
            <p className="mt-0.5 text-xs text-[#8A8780]">
              Pin up to 4 shipped projects onto the main portfolio landing rail.
            </p>
          </div>
          <span className="rounded-full border border-[#38B87C]/40 bg-[#38B87C]/10 px-2.5 py-1 font-mono-tech text-[11px] font-semibold text-[#38B87C]">
            Main Site Slots: {mainCount} / 4
          </span>
        </div>

        {/* Visual 4-Slot Pipeline Indicator */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[0, 1, 2, 3].map((slotIdx) => {
            const featured = projects.filter((p) => p.isFeatured)[slotIdx];
            return (
              <div
                key={slotIdx}
                className={`rounded-xl border p-2.5 transition-all ${
                  featured
                    ? "studio-badge-unlocked"
                    : "border-dashed border-[#2D303B] bg-[#0B0B0D]/60"
                }`}
              >
                <p className="font-mono-tech text-[9px] uppercase tracking-wider text-[#8A8780]">
                  Slot 0{slotIdx + 1}
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#F4F1EA]">
                  {featured ? featured.title : "Open Slot"}
                </p>
              </div>
            );
          })}
        </div>

        {/* Project Domains & Categories Creator */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#262830] pt-3.5">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FF6B70]">
              Project Domains &amp; Categories
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <input
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              placeholder="New domain (e.g. MLOps)..."
              className="min-h-[36px] min-w-0 flex-1 rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA] sm:w-44"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              disabled={!newCategoryInput.trim()}
              className="min-h-[36px] shrink-0 rounded-lg border border-[#D1232B]/70 bg-[#D1232B]/15 px-3 text-xs font-semibold text-[#FF8A8E] hover:bg-[#D1232B]/25 disabled:opacity-40"
            >
              + Add Domain
            </button>
          </div>
        </div>
      </div>

      {/* 02 // Shipped Builds Hangar */}
      <div className="studio-cyber-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-cyber text-base font-bold tracking-wide text-[#F4F1EA]">
              Shipped Projects ({projects.length})
            </h2>
            <p className="text-[11px] text-[#8A8780]">
              Click Edit to load a build into the Blueprint Forge below.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...emptyProject(projects.length + 1),
                isFeatured: mainCount < 4,
              })
            }
            className="min-h-[36px] rounded-xl border border-[#D1232B]/55 bg-[#D1232B]/12 px-3 text-xs font-semibold text-[#FF8A8E] transition-colors hover:bg-[#D1232B]/25"
          >
            + Add Finished Project
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((p) => {
            const hasBanner = Boolean(p.coverImageUrl && !p.coverImageUrl.startsWith("/photos/"));
            const isEditing = form.id === p.id;
            return (
              <div
                key={p.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                  isEditing
                    ? "border-[#D1232B] bg-[#D1232B]/10 shadow-[0_8px_24px_rgba(209,35,43,0.16)]"
                    : "border-[#262830] bg-[#0B0B0D]/80 hover:border-[#3A3D48]"
                }`}
              >
                <div className="flex items-start gap-3">
                  {hasBanner ? (
                    <img
                      src={p.coverImageUrl}
                      alt={p.title}
                      className="h-12 w-16 shrink-0 rounded-lg border border-[#262830] object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-[#262830] bg-[#141519] font-cyber text-xs font-bold text-[#FF6B70]">
                      {p.indexLabel}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-[#F4F1EA]">
                        {p.title}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-tech text-[10px]">
                      <span className="rounded bg-[#161821] px-1.5 py-0.5 text-[#C2BFB8]">
                        {p.category || "Applied AI"}
                      </span>
                      <span className="rounded bg-[#38B87C]/12 px-1.5 py-0.5 text-[#38B87C]">
                        {p.projectStatus}
                      </span>
                      {!p.isVisible && (
                        <span className="text-[#E09F3E]">[Hidden]</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-[#222530] pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleMainPage(p)}
                    className={`min-h-[30px] rounded-lg border px-2 font-mono-tech text-[10px] transition-colors ${
                      p.isFeatured
                        ? "border-[#D1232B] bg-[#D1232B]/20 text-[#FF8A8E]"
                        : "border-[#2D303B] bg-[#141519] text-[#A6A39B]"
                    }`}
                  >
                    {p.isFeatured ? "Main Slot" : "Archive"}
                  </button>
                  <button
                    type="button"
                    onClick={() => loadForEdit(p)}
                    className="min-h-[30px] rounded-lg border border-[#2D303B] bg-[#141519] px-2.5 text-[11px] font-medium text-[#F4F1EA] hover:border-[#38B87C]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateProject(p)}
                    className="min-h-[30px] rounded-lg border border-[#2D303B] bg-[#141519] px-2.5 text-[11px] text-[#A6A39B] hover:text-[#F4F1EA]"
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id, p.title)}
                    className="ml-auto min-h-[30px] rounded-lg border border-[#D1232B]/40 px-2.5 text-[11px] text-[#FF6B70] hover:bg-[#D1232B] hover:text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 03 // Blueprint Forge Form (50/50 Split Responsive) */}
      <form
        onSubmit={handleSubmit}
        className="studio-cyber-card flex flex-col gap-4 rounded-2xl p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222530] pb-3">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
              Blueprint Forge
            </p>
            <h3 className="font-cyber text-base font-bold text-[#F4F1EA]">
              {form.id ? `Editing: ${form.title}` : "Add Completed Project"}
            </h3>
          </div>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyProject(projects.length + 1))}
              className="rounded-lg border border-[#2D303B] px-2.5 py-1 text-[11px] text-[#FF8A8E]"
            >
              New Blank Form
            </button>
          )}
        </div>

        {/* Sub-Panel A: Metadata & Banner */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Index (e.g. 01)</label>
            <input
              required
              value={form.indexLabel || ""}
              onChange={(e) => setForm({ ...form, indexLabel: e.target.value })}
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Domain / Category</label>
            <input
              required
              list="project-domain-suggestions"
              value={form.category || ""}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Agentic AI, Vision..."
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
            />
            <datalist id="project-domain-suggestions">
              {allCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Slug (lowercase-hyphens)</label>
            <input
              required
              value={form.slug || ""}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="my-project-slug"
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Build State</label>
            <select
              value={form.projectStatus || "Completed"}
              onChange={(e) =>
                setForm({
                  ...form,
                  projectStatus: e.target.value as ProjectItem["projectStatus"],
                })
              }
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
            >
              <option value="Completed">Completed</option>
              <option value="Live">Live</option>
              <option value="Open Source">Open Source</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Dedicated Project Banner Image Stage */}
        <div className="rounded-xl border border-[#2D303B] bg-[#0B0B0D] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#FF6B70]">
                Project Banner Image
              </p>
              <p className="text-[11px] text-[#8A8780]">
                16:10 screenshot or banner rendered on project cards.
              </p>
            </div>
            <label className="inline-flex min-h-[36px] cursor-pointer items-center rounded-lg bg-[#D1232B] px-3.5 text-xs font-semibold text-white hover:bg-[#B81D24]">
              {uploadingBanner ? "Uploading..." : "Upload Banner"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleBannerUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="mt-3 grid items-center gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              {form.coverImageUrl && !form.coverImageUrl.startsWith("/photos/") ? (
                <img
                  src={form.coverImageUrl}
                  alt="Project banner preview"
                  className="aspect-[16/10] w-full rounded-lg border border-[#262830] object-cover"
                />
              ) : (
                <div className="flex aspect-[16/10] w-full items-center justify-center rounded-lg border border-dashed border-[#3A3D48] bg-[#141519] text-center font-mono-tech text-[10px] text-[#8A8780]">
                  Architectural Schematic Active
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:col-span-7">
              <label className="block text-[11px] text-[#A6A39B]">Or Pick Existing Banner</label>
              <select
                value={form.coverImageUrl || ""}
                onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#141519] px-3 text-xs text-[#F4F1EA]"
              >
                <option value="">Use System Schematic Preview</option>
                {projectMedia.map((m) => (
                  <option key={m.id} value={m.storagePath}>
                    {m.filename} ({m.category})
                  </option>
                ))}
              </select>
              {form.coverImageUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, coverImageUrl: "" })}
                  className="self-start text-[11px] text-[#8A8780] hover:text-[#FF6B70]"
                >
                  Clear custom banner
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sub-Panel B: Narrative & Architecture */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Project Title</label>
            <input
              required
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Subtitle / Tagline</label>
            <input
              value={form.subtitle || ""}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-[#A6A39B]">Project Summary</label>
          <textarea
            required
            rows={2}
            value={form.shortDescription || ""}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] p-2.5 text-sm text-[#F4F1EA]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Problem Addressed</label>
            <textarea
              rows={2}
              value={form.problemStatement || ""}
              onChange={(e) => setForm({ ...form, problemStatement: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] p-2.5 text-xs text-[#F4F1EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Implemented Solution</label>
            <textarea
              rows={2}
              value={form.proposedSolution || ""}
              onChange={(e) => setForm({ ...form, proposedSolution: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] p-2.5 text-xs text-[#F4F1EA]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Tech Stack (comma-separated)</label>
            <input
              value={(form.technologies || []).join(", ")}
              onChange={(e) =>
                setForm({
                  ...form,
                  technologies: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA]"
            />
            {(form.technologies || []).length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {(form.technologies || []).slice(0, 6).map((t) => (
                  <span
                    key={t}
                    className="rounded border border-[#2D303B] bg-[#161821] px-1.5 py-0.5 font-mono-tech text-[10px] text-[#C2BFB8]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">
              Capability Highlights (comma-separated)
            </label>
            <input
              value={(form.keyAreas || []).join(", ")}
              onChange={(e) =>
                setForm({
                  ...form,
                  keyAreas: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] text-[#A6A39B]">
              Shipped Features (one per line)
            </label>
            <textarea
              rows={2}
              value={(form.features || []).join("\n")}
              onChange={(e) =>
                setForm({
                  ...form,
                  features: e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] p-2.5 text-xs text-[#F4F1EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">System Architecture Overview</label>
            <textarea
              rows={2}
              value={form.architectureSummary || ""}
              onChange={(e) => setForm({ ...form, architectureSummary: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] p-2.5 text-xs text-[#F4F1EA]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] text-[#A6A39B]">GitHub URL</label>
            <input
              type="url"
              value={form.githubUrl || ""}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="https://github.com/..."
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Live URL</label>
            <input
              type="url"
              value={form.liveUrl || ""}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              placeholder="https://..."
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#A6A39B]">Timeline</label>
            <input
              value={form.timeline || ""}
              onChange={(e) => setForm({ ...form, timeline: e.target.value })}
              placeholder="e.g. 2026"
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-[#222530] pt-3 text-xs text-[#F4F1EA]">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(form.isFeatured)}
              disabled={!form.isFeatured && mainCount >= 4}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="accent-[#D1232B]"
            />
            Show on Main Page ({mainCount}/4)
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(form.isVisible)}
              onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
              className="accent-[#D1232B]"
            />
            Visible publicly
          </label>
          <label className="inline-flex items-center gap-2">
            Order:
            <input
              type="number"
              min={1}
              value={form.displayOrder || 1}
              onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
              className="w-16 rounded border border-[#3A3D48] bg-[#0B0B0D] px-2 py-1"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="ml-auto min-h-[40px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(209,35,43,0.3)] hover:from-[#E52B34]"
          >
            {saving ? "Saving..." : "Save Project to Draft"}
          </button>
        </div>
      </form>
    </div>
  );
}
