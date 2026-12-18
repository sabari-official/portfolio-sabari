"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PortfolioSnapshot } from "@/lib/types";

interface LivePreviewPaneProps {
  draft: PortfolioSnapshot;
  published: PortfolioSnapshot;
  activeSectionId?: string;
  heightMode?: "compact" | "expanded";
  onToggleHeightMode?: () => void;
}

const PREVIEW_JUMP_SECTIONS = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export function LivePreviewPane({
  draft,
  published,
  activeSectionId,
  heightMode = "compact",
  onToggleHeightMode,
}: LivePreviewPaneProps) {
  const [sourceMode, setSourceMode] = useState<"draft" | "published">("draft");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [frameReady, setFrameReady] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.72);

  const activeSnapshot = sourceMode === "draft" ? draft : published;

  // Detect live differences between Draft and Published cleanly
  const hasPendingDiff = useMemo(() => {
    try {
      return (
        JSON.stringify({ ...draft, mode: "draft" }) !==
        JSON.stringify({ ...published, mode: "draft" })
      );
    } catch {
      return false;
    }
  }, [draft, published]);

  const targetWidth =
    viewport === "mobile" ? 390 : viewport === "tablet" ? 820 : 1440;
  const targetHeight =
    viewport === "mobile" ? 844 : viewport === "tablet" ? 1020 : 900;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      const availW = Math.max(240, el.clientWidth - 28);
      setScale(Math.min(1, availW / targetWidth));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [targetWidth]);

  // Fast 80ms instant sync so edits show visibly in the futuristic window
  useEffect(() => {
    if (!frameReady || !iframeRef.current?.contentWindow) return;
    const timer = setTimeout(() => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "STUDIO_SNAPSHOT_SYNC", snapshot: activeSnapshot },
        window.location.origin
      );
    }, 80);
    return () => clearTimeout(timer);
  }, [activeSnapshot, frameReady]);

  const scrollPreviewTo = (sectionId: string) => {
    if (!frameReady || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      { type: "STUDIO_SCROLL_SECTION", sectionId },
      window.location.origin
    );
  };

  useEffect(() => {
    if (!autoFollow || !activeSectionId || !frameReady) return;
    scrollPreviewTo(activeSectionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSectionId, autoFollow, frameReady]);

  return (
    <div className="studio-os-panel studio-simulator-shell flex h-full flex-col overflow-hidden rounded-2xl border">
      {/* Futuristic Preview Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222530] bg-[#111319] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D1232B]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E09F3E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#38B87C]" />
          </div>
          <span className="font-mono-tech text-[11px] font-semibold text-[#F4F1EA]">
            Interactive Simulator ({targetWidth}px)
          </span>
          {hasPendingDiff ? (
            <span className="rounded-full border border-[#E09F3E]/40 bg-[#E09F3E]/15 px-2 py-0.5 font-mono-tech text-[10px] text-[#E09F3E]">
              Draft Differs
            </span>
          ) : (
            <span className="rounded-full border border-[#38B87C]/35 bg-[#38B87C]/12 px-2 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
              Live Synced
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onToggleHeightMode && (
            <button
              type="button"
              onClick={onToggleHeightMode}
              className="inline-flex min-h-[28px] items-center rounded-lg border border-[#262936] bg-[#090A0E] px-2.5 font-mono-tech text-[10px] uppercase text-[#C2BFB8] transition-colors hover:border-[#D1232B] hover:text-[#FF8A8E]"
              title="Toggle vertical simulator height"
            >
              {heightMode === "expanded" ? "Compact View" : "Expand View"}
            </button>
          )}

          {/* Source Toggle: Draft vs Published Live */}
          <div className="inline-flex rounded-lg border border-[#262936] bg-[#090A0E] p-0.5">
            <button
              type="button"
              onClick={() => setSourceMode("draft")}
              className={`min-h-[28px] rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                sourceMode === "draft"
                  ? "bg-[#E09F3E] text-[#090A0E]"
                  : "text-[#8A8D98] hover:text-[#F4F1EA]"
              }`}
            >
              Draft
            </button>
            <button
              type="button"
              onClick={() => setSourceMode("published")}
              className={`min-h-[28px] rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                sourceMode === "published"
                  ? "bg-[#38B87C] text-[#090A0E]"
                  : "text-[#8A8D98] hover:text-[#F4F1EA]"
              }`}
            >
              Live
            </button>
          </div>

          {/* Device Size Switcher */}
          <div className="inline-flex rounded-lg border border-[#262936] bg-[#090A0E] p-0.5">
            {(["desktop", "tablet", "mobile"] as const).map((vp) => (
              <button
                key={vp}
                type="button"
                onClick={() => setViewport(vp)}
                className={`min-h-[28px] rounded-md px-2.5 font-mono-tech text-[10px] uppercase transition-colors ${
                  viewport === vp
                    ? "bg-[#D1232B] text-white"
                    : "text-[#8A8D98] hover:text-[#F4F1EA]"
                }`}
              >
                {vp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section Quick-Jump & Auto-Follow Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222530] bg-[#0B0C10] px-3.5 py-2">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {PREVIEW_JUMP_SECTIONS.map((sec) => {
            const focused = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollPreviewTo(sec.id)}
                className={`rounded-md px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider transition-colors ${
                  focused
                    ? "bg-[#D1232B]/20 text-[#FF8A8E]"
                    : "text-[#8A8D98] hover:text-[#F4F1EA]"
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono-tech text-[10px] text-[#8A8D98]">
          <input
            type="checkbox"
            checked={autoFollow}
            onChange={(e) => setAutoFollow(e.target.checked)}
            className="accent-[#D1232B]"
          />
          <span>Auto-Focus Section</span>
        </label>
      </div>

      {/* Scaled Interactive Portfolio Window */}
      <div
        ref={containerRef}
        className="flex flex-1 items-start justify-center overflow-auto bg-[#07080B] p-3.5"
      >
        <div
          style={{
            width: Math.round(targetWidth * scale),
            height: Math.round(targetHeight * scale),
          }}
          className="relative shrink-0 overflow-hidden rounded-xl border border-[#2A2D39] bg-[#0B0B0D] shadow-2xl transition-all duration-300 ease-out"
        >
          <iframe
            ref={iframeRef}
            title="Live Portfolio Preview"
            src="/studio/preview"
            onLoad={() => setFrameReady(true)}
            style={{
              width: targetWidth,
              height: targetHeight,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            className="border-0 bg-[#0B0B0D]"
          />
        </div>
      </div>
    </div>
  );
}
