"use client";

import { useMemo, useState } from "react";
import type { SkillItem } from "@/lib/types";
import { defaultSkillCategories } from "@/lib/validation/schemas";
import { TechLogoBadge } from "@/components/portfolio/shared/TechLogoBadge";

interface SkillsManagerProps {
  skills: SkillItem[];
  onRefresh: () => Promise<void>;
  onStatus: (msg: string) => void;
}

export function SkillsManager({ skills, onRefresh, onStatus }: SkillsManagerProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("AI & Machine Learning");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoSource, setLogoSource] = useState<SkillItem["logoSource"]>("fallback");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(skills.length + 1);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [lookingUp, setLookingUp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newDomainInput, setNewDomainInput] = useState("");

  const allCategories = useMemo(() => {
    const set = new Set<string>(defaultSkillCategories);
    for (const c of customCategories) set.add(c);
    for (const sk of skills) {
      if (sk.category) set.add(sk.category);
    }
    return Array.from(set);
  }, [customCategories, skills]);

  const handleAddSkillDomain = () => {
    const trimmed = newDomainInput.trim();
    if (!trimmed) return;
    if (!allCategories.includes(trimmed)) {
      setCustomCategories((prev) => [...prev, trimmed]);
    }
    setCategory(trimmed);
    setNewDomainInput("");
    onStatus(`Added skill domain "${trimmed}" and selected it.`);
  };

  const handleLookupLogo = async () => {
    if (!name.trim()) return;
    setLookingUp(true);
    try {
      const res = await fetch("/api/cms/skills/logo-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setLogoUrl(data.logoUrl || "");
        setLogoSource(data.logoSource || "fallback");
        onStatus(
          data.logoUrl
            ? `Cached logo from ${data.logoSource} (${data.matchedLabel})`
            : `No external SVG found for "${name}"; using crisp initial fallback.`
        );
      }
    } finally {
      setLookingUp(false);
    }
  };

  const handleManualLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "tech-logo");
    fd.append("altText", `${name || "Technology"} logo`);

    const res = await fetch("/api/cms/media", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.asset) {
      setLogoUrl(data.asset.storagePath);
      setLogoSource("upload");
      onStatus("Uploaded and assigned custom technology logo.");
    } else {
      onStatus(data.error || "Logo upload failed.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/cms/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name,
          category: category.trim(),
          description,
          logoUrl,
          logoSource,
          isFeatured,
          isVisible,
          displayOrder: Number(displayOrder) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onStatus(data.error || "Failed to save skill");
        return;
      }
      onStatus(`Saved "${name}" under category "${category.trim()}" to draft.`);
      setEditingId(undefined);
      setName("");
      setDescription("");
      setLogoUrl("");
      setLogoSource("fallback");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (sk: SkillItem) => {
    setEditingId(sk.id);
    setName(sk.name);
    setCategory(sk.category);
    setDescription(sk.description);
    setLogoUrl(sk.logoUrl);
    setLogoSource(sk.logoSource);
    setIsFeatured(sk.isFeatured);
    setIsVisible(sk.isVisible);
    setDisplayOrder(sk.displayOrder);
  };

  const handleDelete = async (id: string) => {
    if (deletingId === id) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/cms/skills?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onStatus("Removed skill cleanly.");
        await onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        onStatus(data.error || "Failed to delete skill.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = skills.filter((s) => {
    const catOk = filterCat === "All" || s.category === filterCat;
    const qOk =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase());
    return catOk && qOk;
  });

  return (
    <div className="flex flex-col gap-5">
      {/* 01 // Skill Domain Chips + Custom Domain Adder */}
      <div className="studio-cyber-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF6B70]">
              01 · Skill Domains &amp; Categories
            </p>
            <p className="mt-0.5 text-xs text-[#8A8780]">
              Filter by domain or mint a new custom category badge.
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <input
              value={newDomainInput}
              onChange={(e) => setNewDomainInput(e.target.value)}
              placeholder="New domain (e.g. MLOps)..."
              className="min-h-[36px] min-w-0 flex-1 rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA] sm:w-44"
            />
            <button
              type="button"
              onClick={handleAddSkillDomain}
              disabled={!newDomainInput.trim()}
              className="min-h-[36px] shrink-0 rounded-lg border border-[#D1232B]/70 bg-[#D1232B]/15 px-3 text-xs font-semibold text-[#FF8A8E] hover:bg-[#D1232B]/25 disabled:opacity-40"
            >
              + Add Domain
            </button>
          </div>
        </div>

        <div className="no-scrollbar mt-3.5 flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterCat("All")}
            className={`shrink-0 rounded-full border px-3 py-1 font-mono-tech text-[10px] transition-all ${
              filterCat === "All"
                ? "border-[#D1232B] bg-[#D1232B]/20 text-[#FF8A8E]"
                : "border-[#2D303B] bg-[#0B0B0D] text-[#8A8780] hover:text-[#F4F1EA]"
            }`}
          >
            All ({skills.length})
          </button>
          {allCategories.map((c) => {
            const cnt = skills.filter((s) => s.category === c).length;
            const active = filterCat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setFilterCat(c)}
                className={`shrink-0 rounded-full border px-3 py-1 font-mono-tech text-[10px] transition-all ${
                  active
                    ? "border-[#D1232B] bg-[#D1232B]/20 text-[#FF8A8E]"
                    : "border-[#2D303B] bg-[#0B0B0D] text-[#8A8780] hover:text-[#F4F1EA]"
                }`}
              >
                {c} ({cnt})
              </button>
            );
          })}
        </div>
      </div>

      {/* 02 // Logo Synthesizer & Skill Form */}
      <form
        onSubmit={handleSave}
        className="studio-cyber-card flex flex-col gap-4 rounded-2xl p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222530] pb-3">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
              02 · Tech Synthesizer
            </p>
            <h2 className="font-cyber text-base font-bold text-[#F4F1EA]">
              {editingId ? `Editing: ${name}` : "Add Skill & Auto Logo Fetch"}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(undefined);
                setName("");
                setDescription("");
                setLogoUrl("");
                setLogoSource("fallback");
              }}
              className="rounded-lg border border-[#2D303B] px-2.5 py-1 text-xs text-[#FF6B70] hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="sk-name" className="block text-[11px] font-medium text-[#A6A39B]">
              Skill Name
            </label>
            <div className="mt-1 flex gap-1.5">
              <input
                id="sk-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. FastAPI, LangGraph, Rust"
                className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
              />
              <button
                type="button"
                onClick={handleLookupLogo}
                disabled={lookingUp || !name.trim()}
                className="min-h-[38px] shrink-0 rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-2.5 text-[11px] font-semibold text-[#FF8A8E] hover:border-[#FF6B70] disabled:opacity-50"
              >
                {lookingUp ? "Scan..." : "Fetch SVG"}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="sk-cat" className="block text-[11px] font-medium text-[#A6A39B]">
              Category (Select or Custom)
            </label>
            <input
              id="sk-cat"
              required
              list="skill-category-suggestions"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Any category name..."
              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-sm text-[#F4F1EA]"
            />
            <datalist id="skill-category-suggestions">
              {allCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Glowing Logo Pedestal Preview */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2D303B] bg-[#0B0B0D] p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D1232B]/40 bg-[#141519] shadow-[0_0_20px_rgba(209,35,43,0.18)]">
              <TechLogoBadge name={name || "Tech"} logoUrl={logoUrl} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-[#F4F1EA]">
                  {name.trim() || "New Technology"}
                </p>
                <span className="rounded bg-[#38B87C]/15 px-1.5 py-0.5 font-mono-tech text-[9px] uppercase text-[#38B87C]">
                  {logoSource}
                </span>
              </div>
              <p className="mt-0.5 truncate font-mono-tech text-[10px] text-[#8A8780]">
                {logoUrl || "Fallback initial monogram active"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <label className="inline-flex min-h-[34px] cursor-pointer items-center rounded-lg border border-[#3A3D48] px-3 text-xs text-[#F4F1EA] hover:border-[#FF6B70]">
              Upload SVG/PNG
              <input
                type="file"
                accept="image/svg+xml,image/png,image/webp,image/jpeg"
                onChange={handleManualLogoUpload}
                className="sr-only"
              />
            </label>
            {logoUrl && (
              <button
                type="button"
                onClick={() => {
                  setLogoUrl("");
                  setLogoSource("fallback");
                }}
                className="min-h-[34px] rounded-lg border border-[#262830] px-2.5 text-xs text-[#8A8780] hover:text-[#F4F1EA]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#F4F1EA]">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="accent-[#D1232B]"
            />
            Visible publicly
          </label>
          <label className="inline-flex items-center gap-2">
            Order:
            <input
              type="number"
              min={1}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-16 rounded border border-[#3A3D48] bg-[#0B0B0D] px-2 py-1 text-xs"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="ml-auto min-h-[40px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(209,35,43,0.3)] hover:from-[#E52B34]"
          >
            {saving ? "Saving..." : editingId ? "Update Skill" : "Save Skill to Draft"}
          </button>
        </div>
      </form>

      {/* 03 // Visual Tech Matrix Cards */}
      <div className="studio-cyber-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-cyber text-sm font-bold text-[#F4F1EA]">
            Skill Matrix ({filtered.length})
          </h3>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter skills..."
            className="min-h-[36px] w-full rounded-lg border border-[#3A3D48] bg-[#0B0B0D] px-3 text-xs text-[#F4F1EA] sm:w-56"
          />
        </div>

        <div className="grid max-h-[460px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {filtered.map((sk) => (
            <div
              key={sk.id}
              data-skill-row={sk.name}
              className="flex items-center justify-between gap-2.5 rounded-xl border border-[#262830] bg-[#0B0B0D]/85 p-3 transition-colors hover:border-[#3A3D48]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <TechLogoBadge name={sk.name} logoUrl={sk.logoUrl} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#F4F1EA]">
                    {sk.name}{" "}
                    {!sk.isVisible && (
                      <span className="font-mono-tech text-[9px] text-[#E09F3E]">[Hidden]</span>
                    )}
                  </p>
                  <p className="truncate font-mono-tech text-[10px] text-[#8A8780]">
                    {sk.category} · #{sk.displayOrder}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(sk)}
                  className="min-h-[30px] rounded-lg border border-[#3A3D48] px-2 text-[11px] text-[#F4F1EA] hover:border-[#38B87C]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  data-testid={`delete-skill-${sk.id}`}
                  disabled={deletingId === sk.id}
                  onClick={() => handleDelete(sk.id)}
                  className="min-h-[30px] rounded-lg border border-[#D1232B]/50 px-2 text-[11px] text-[#FF6B70] hover:bg-[#D1232B] hover:text-white disabled:opacity-50"
                >
                  {deletingId === sk.id ? "..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
