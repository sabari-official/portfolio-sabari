"use client";

import { useState } from "react";
import type { MediaAsset } from "@/lib/types";

interface MediaLibraryManagerProps {
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  onStatus: (msg: string) => void;
}

export function MediaLibraryManager({
  media,
  onRefresh,
  onStatus,
}: MediaLibraryManagerProps) {
  const [category, setCategory] = useState<MediaAsset["category"]>("project");
  const [altText, setAltText] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [editAltText, setEditAltText] = useState("");
  const [editCategory, setEditCategory] = useState<MediaAsset["category"]>("project");
  const [savingEdit, setSavingEdit] = useState(false);

  const startEditAsset = (asset: MediaAsset) => {
    setEditingAssetId(asset.id);
    setEditAltText(asset.altText);
    setEditCategory(asset.category);
  };

  const handleSaveAssetEdit = async (id: string) => {
    setSavingEdit(true);
    try {
      const res = await fetch("/api/cms/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, altText: editAltText, category: editCategory }),
      });
      if (res.ok) {
        setEditingAssetId(null);
        onStatus("Updated media metadata & alt text.");
        await onRefresh();
      } else {
        onStatus("Could not update media asset.");
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      fd.append("altText", altText.trim() || file.name);

      const res = await fetch("/api/cms/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        onStatus(data.error || "Upload failed");
        return;
      }
      onStatus(`Uploaded "${file.name}" -> ${data.asset.storagePath}`);
      setAltText("");
      await onRefresh();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    const res = await fetch(`/api/cms/media?id=${encodeURIComponent(asset.id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      const refs = Array.isArray(data.usedBy) ? ` Used by: ${data.usedBy.join(", ")}` : "";
      onStatus(`${data.error || "Delete blocked"}${refs}`);
      return;
    }
    onStatus(`Deleted asset "${asset.filename}".`);
    await onRefresh();
  };

  const filtered = media.filter((m) => {
    const catOk = filterCat === "all" || m.category === filterCat;
    const qOk =
      !search ||
      m.filename.toLowerCase().includes(search.toLowerCase()) ||
      m.altText.toLowerCase().includes(search.toLowerCase());
    return catOk && qOk;
  });

  return (
    <div className="flex flex-col gap-5">
      {/* 01 // Dropzone Upload Stage */}
      <div className="studio-cyber-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF6B70]">
              01 · Visual Asset Vault
            </p>
            <h2 className="font-cyber mt-0.5 text-base font-bold text-[#F4F1EA]">
              Upload Media or PDF Resume
            </h2>
          </div>
          <span className="rounded-full border border-[#38B87C]/40 bg-[#38B87C]/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
            {media.length} Stored Assets
          </span>
        </div>

        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MediaAsset["category"])}
            className="min-h-[38px] rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA]"
          >
            <option value="portrait">Portrait</option>
            <option value="project">Project</option>
            <option value="tech-logo">Tech Logo</option>
            <option value="resume">Resume (PDF)</option>
            <option value="general">General</option>
          </select>

          <input
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Accessible alt text or label"
            className="min-h-[38px] rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA]"
          />

          <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-4 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(209,35,43,0.3)] hover:from-[#E52B34]">
            {uploading ? "Uploading..." : "+ Select File"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
              onChange={handleUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* 02 // Asset Grid & Lock Status */}
      <div className="studio-cyber-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: "all", label: `All (${media.length})` },
                { id: "portrait", label: "Portraits" },
                { id: "project", label: "Projects" },
                { id: "tech-logo", label: "Logos" },
                { id: "resume", label: "Resumes" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterCat(f.id)}
                className={`shrink-0 rounded-full border px-3 py-1 font-mono-tech text-[10px] transition-all ${
                  filterCat === f.id
                    ? "border-[#D1232B] bg-[#D1232B]/20 text-[#FF8A8E]"
                    : "border-[#2D303B] bg-[#0B0B0D] text-[#8A8780] hover:text-[#F4F1EA]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename or alt..."
            className="min-h-[36px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA] sm:w-48"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((asset) => {
            const locked = Boolean(asset.usageCount && asset.usageCount > 0);
            const isEditing = editingAssetId === asset.id;
            return (
              <div
                key={asset.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#262830] bg-[#0B0B0D]/85 p-3.5 transition-all hover:border-[#3A3D48]"
              >
                <div className="flex items-start gap-3">
                  {asset.mimeType === "application/pdf" ? (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#D1232B]/40 bg-[#141519] font-cyber text-xs font-bold text-[#FF6B70]">
                      PDF
                    </div>
                  ) : (
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#262830] bg-[radial-gradient(circle,#1e2028_1px,transparent_1px)] [background-size:8px_8px] p-1">
                      <img
                        src={asset.storagePath}
                        alt={asset.altText}
                        width={64}
                        height={64}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#F4F1EA]">
                      {asset.filename}
                    </p>
                    <p className="mt-0.5 font-mono-tech text-[10px] text-[#FF8A8E]">
                      {asset.category}{asset.width ? ` · ${asset.width}x${asset.height}` : ""}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] text-[#8A8780]">
                      {asset.altText}
                    </p>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex flex-col gap-2 rounded-lg border border-[#D1232B]/40 bg-[#141519] p-2.5">
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value as MediaAsset["category"])}
                      className="min-h-[34px] rounded border border-[#3A3D48] bg-[#0B0B0D] px-2 text-xs text-[#F4F1EA]"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="project">Project</option>
                      <option value="tech-logo">Tech Logo</option>
                      <option value="resume">Resume (PDF)</option>
                      <option value="general">General</option>
                    </select>
                    <input
                      value={editAltText}
                      onChange={(e) => setEditAltText(e.target.value)}
                      placeholder="Alt text..."
                      className="min-h-[34px] rounded border border-[#3A3D48] bg-[#0B0B0D] px-2 text-xs text-[#F4F1EA]"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingAssetId(null)}
                        className="rounded border border-[#2D303B] px-2.5 py-1 text-[10px] text-[#A6A39B]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => void handleSaveAssetEdit(asset.id)}
                        className="rounded bg-[#D1232B] px-2.5 py-1 text-[10px] font-semibold text-white"
                      >
                        {savingEdit ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 border-t border-[#222530] pt-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] ${
                      locked
                        ? "border border-[#38B87C]/35 bg-[#38B87C]/10 text-[#38B87C]"
                        : "bg-[#161821] text-[#8A8780]"
                    }`}
                  >
                    {locked ? `Active (${asset.usageCount})` : "Standby"}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditAsset(asset)}
                      className="min-h-[30px] rounded-lg border border-[#2D303B] px-2.5 text-[11px] text-[#F4F1EA] hover:border-[#38B87C]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(asset.storagePath);
                        onStatus(`Copied asset path: ${asset.storagePath}`);
                      }}
                      className="min-h-[30px] rounded-lg border border-[#2D303B] px-2.5 text-[11px] text-[#C2BFB8] hover:text-[#F4F1EA]"
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      className="min-h-[30px] rounded-lg border border-[#D1232B]/50 px-2.5 text-[11px] text-[#FF6B70] hover:bg-[#D1232B] hover:text-white"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
