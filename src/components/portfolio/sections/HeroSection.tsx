"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { AiPulseItem } from "@/app/api/ai-pulse/route";
import { fetchLiveAiPulseWithFallback } from "@/lib/ai-pulse-client";
import type { ContactSettings, ProfileContent, SiteMetadata } from "@/lib/types";
import { StudioAtmosphereCanvas } from "../motion/StudioAtmosphereCanvas";
import { TechLogoBadge } from "../shared/TechLogoBadge";

interface HeroSectionProps {
  profile: ProfileContent;
  contact: ContactSettings;
  metadata?: SiteMetadata;
  isPreview?: boolean;
}

const CYBER_DEPTH_SHADOW = [
  "0 2px 0 #b8b2a8",
  "0 5px 0 #3f181f",
  "0 10px 20px rgba(209, 35, 43, 0.34)",
].join(", ");

const ROLE_DEPTH_SHADOW = [
  "0 2px 0 #35161b",
  "-2px 0 0 rgba(255, 42, 60, 0.42)",
  "0 8px 18px rgba(209, 35, 43, 0.32)",
].join(", ");

const DEFAULT_FALLBACK_ITEMS: AiPulseItem[] = [
  {
    id: "ai-fallback-1",
    kind: "motivation",
    label: "Engineering Note",
    title: "Understand the failure mode deeply before adding another model layer.",
    url: "",
    sourceName: "Engineering Principles",
  },
  {
    id: "ai-fallback-2",
    kind: "domain",
    label: "Retrieval Architecture",
    title: "Structured chunking and pgvector hybrid search keep LLM answers strictly grounded.",
    url: "#projects",
    sourceName: "Curated Applied AI",
  },
];

/**
 * Interactive Back-Layer Cyberpunk Glitch Nameplate.
 * Uses a stable fixed hitbox and target state lock so continuous hover
 * never causes jitter bounce or gets stuck mid-characters.
 */
function CyberpunkGlitchNameplate({
  name,
  roleLabel,
  isPreview,
}: {
  name: string;
  roleLabel: string;
  isPreview?: boolean;
}) {
  const targetDefault = name.replace(/\s+/g, " ").trim().toUpperCase();
  const targetHover = roleLabel.replace(/\s+/g, " ").trim().toUpperCase();

  const [isMorphed, setIsMorphed] = useState(false);
  const [isGlitching, setIsGlitching] = useState(false);
  const [displayText, setDisplayText] = useState(targetDefault);

  const activeTargetRef = useRef<boolean>(false);
  const swapTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplayText(activeTargetRef.current ? targetHover : targetDefault);
  }, [targetDefault, targetHover]);

  // Brief cyberpunk launch flash right on Hero mount
  useEffect(() => {
    if (isPreview) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setIsGlitching(true);
    const t = window.setTimeout(() => setIsGlitching(false), 380);
    return () => window.clearTimeout(t);
  }, [isPreview]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  const transitionTo = (nextMorphed: boolean) => {
    if (activeTargetRef.current === nextMorphed) return;
    activeTargetRef.current = nextMorphed;
    const finalText = nextMorphed ? targetHover : targetDefault;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIsMorphed(nextMorphed);
      setDisplayText(finalText);
      return;
    }

    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);

    setIsGlitching(true);
    // Clean single mid-frame letter transition without noisy random digits
    swapTimerRef.current = window.setTimeout(() => {
      setIsMorphed(nextMorphed);
      setDisplayText(finalText);
    }, 110);

    settleTimerRef.current = window.setTimeout(() => {
      setIsGlitching(false);
    }, 320);
  };

  return (
    <div
      onPointerEnter={() => transitionTo(true)}
      onPointerLeave={() => transitionTo(false)}
      onClick={() => transitionTo(!activeTargetRef.current)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          transitionTo(!activeTargetRef.current);
        }
      }}
      aria-label={`${name} — interact to switch to ${roleLabel}`}
      className="pointer-events-auto relative mx-auto flex min-h-[48px] w-full max-w-[96vw] cursor-pointer select-none items-center justify-center sm:min-h-[115px] md:max-w-[88vw]"
    >
      <span
        data-text={displayText}
        className={`cyber-glitch-text ${isGlitching ? "is-glitching" : ""} block whitespace-nowrap text-center leading-[0.9] transition-all duration-200 ${
          isMorphed
            ? "font-display text-[clamp(1.05rem,5.2vw,1.65rem)] font-extrabold italic tracking-[0.04em] text-[#FF8A8E] sm:text-[clamp(1.75rem,4.5vw,2.9rem)] lg:text-[clamp(2.7rem,4.4vw,4.35rem)]"
            : "font-cyber text-[clamp(2.2rem,10.6vw,3.3rem)] font-extrabold tracking-[0.08em] text-[#F4F1EA] sm:text-[clamp(3.3rem,8.8vw,5.4rem)] sm:tracking-[0.11em] lg:text-[clamp(5.2rem,8.6vw,8.6rem)]"
        }`}
        style={{
          textShadow: isMorphed ? ROLE_DEPTH_SHADOW : CYBER_DEPTH_SHADOW,
        }}
      >
        {displayText}
      </span>
    </div>
  );
}

/**
 * Editorial Applied AI Dispatch Widget:
 * Shows live AI & Tech news or developer motivation in large, calm display type,
 * with interval & mode controlled directly in /studio -> Nav & AI Feed.
 */
function AiEditorialDispatch({
  mode = "auto",
  intervalSec = 30,
  sources = ["hn", "devto", "motivation", "tagline"],
  customItems = [],
  compact = false,
}: {
  mode?: SiteMetadata["aiPulseMode"];
  intervalSec?: number;
  sources?: string[];
  customItems?: string[];
  compact?: boolean;
}) {
  const [fetchedItems, setFetchedItems] = useState<AiPulseItem[]>(DEFAULT_FALLBACK_ITEMS);
  const [index, setIndex] = useState(0);

  const customPulseItems = useMemo<AiPulseItem[]>(
    () =>
      (customItems || []).map((line, idx) => ({
        id: `custom-${idx}`,
        kind: "motivation",
        label: "Studio Dispatch",
        title: line,
        url: "",
        sourceName: "Studio Custom",
      })),
    [customItems]
  );

  const sourcesKey = (sources || []).join(",");
  useEffect(() => {
    if (mode === "custom") return;
    let cancelled = false;
    fetchLiveAiPulseWithFallback(
      mode,
      sourcesKey.split(",").filter(Boolean),
      false
    )
      .then((data) => {
        if (!cancelled && data.items.length > 0) {
          setFetchedItems(data.items);
          setIndex(0);
        }
      })
      .catch(() => {
        // Keep clean fallback cleanly
      });
    return () => {
      cancelled = true;
    };
  }, [mode, sourcesKey]);

  const items = useMemo(() => {
    if (mode === "custom" && customPulseItems.length > 0) {
      return customPulseItems;
    }
    if (customPulseItems.length > 0 && mode === "auto") {
      return [...customPulseItems, ...fetchedItems];
    }
    return fetchedItems;
  }, [mode, customPulseItems, fetchedItems]);

  useEffect(() => {
    setIndex(0);
  }, [mode, items.length]);

  useEffect(() => {
    if (!intervalSec || intervalSec <= 0 || items.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ms = Math.max(10, intervalSec) * 1000;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [items.length, intervalSec]);

  const current = items[index] || DEFAULT_FALLBACK_ITEMS[0];
  const isExternal = current.url.startsWith("http");

  return (
    <div
      data-testid="ai-editorial-dispatch"
      className={
        compact
          ? "mx-auto flex w-full max-w-[360px] flex-col items-center text-center"
          : "max-w-[440px] border-l-[3px] border-[#D1232B] pl-4"
      }
    >
      <div className={`flex items-center gap-2 ${compact ? "justify-center" : ""}`}>
        <span className="h-[2px] w-4 bg-[#D1232B]" aria-hidden="true" />
        <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF8A8E]">
          {current.label}
        </span>
      </div>

      {isExternal ? (
        <a
          href={current.url}
          target="_blank"
          rel="noreferrer noopener"
          className="group mt-2 block font-display text-lg font-bold leading-[1.24] tracking-tight text-[#F4F1EA] transition-colors hover:text-[#FF8A8E] sm:text-xl lg:text-[1.42rem]"
        >
          <span>{current.title}</span>{" "}
          <span className="font-mono-tech inline-block text-sm text-[#FF6B70] transition-transform duration-200 group-hover:translate-x-1">
            -&gt;
          </span>
        </a>
      ) : (
        <p className="mt-2 font-display text-lg font-bold leading-[1.24] tracking-tight text-[#F4F1EA] sm:text-xl lg:text-[1.42rem]">
          {current.title}
        </p>
      )}
    </div>
  );
}

export function HeroSection({
  profile,
  contact,
  metadata,
  isPreview = false,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const nameStageRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const heroImgSrc = profile.heroPhotoPath || "/photos/hero-portrait.webp";
  const resumeHref = encodeURI(profile.resumeUrl || "/Sabarivasan-Resume.pdf");

  const githubLink =
    contact.githubUrl ||
    contact.otherLinks.find((l) => l.platform.toLowerCase().includes("github"))?.url ||
    "https://github.com/sabari-official";
  const linkedinLink =
    contact.linkedinUrl ||
    contact.otherLinks.find((l) => l.platform.toLowerCase().includes("linkedin"))?.url ||
    "https://www.linkedin.com/in/sabarivasan-e/";

  useEffect(() => {
    const sec = sectionRef.current;
    if (isPreview || !sec || window.matchMedia("(pointer: coarse)").matches) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const commit = () => {
      rafId = 0;
      if (nameStageRef.current) {
        nameStageRef.current.style.transform = `translate3d(${targetX * -10}px, ${targetY * -5}px, 0)`;
      }
      if (portraitWrapRef.current) {
        portraitWrapRef.current.style.transform = `translate3d(${targetX * 8}px, ${targetY * 4}px, 0)`;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (window.innerWidth < 768) return;
      const rect = sec.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (!rafId) rafId = requestAnimationFrame(commit);
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(commit);
    };

    sec.addEventListener("pointermove", onMove, { passive: true });
    sec.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      sec.removeEventListener("pointermove", onMove);
      sec.removeEventListener("pointerleave", onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPreview]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[calc(100dvh-56px)] scroll-mt-14 flex-col justify-between overflow-hidden border-b border-[#262830] md:min-h-[calc(100dvh-72px)] md:scroll-mt-[72px]"
    >
      {/* Ambient Studio Lighting + Lightweight Binary / Neural Field */}
      {isPreview ? (
        <div className="rim-aura pointer-events-none absolute inset-0" aria-hidden="true" />
      ) : (
        <StudioAtmosphereCanvas intensity={1.08} />
      )}

      {/* Subtle Opening Aperture Orbit Ring */}
      {!isPreview && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center overflow-hidden"
        >
          <div className="hero-launch-ring h-[min(82vw,640px)] w-[min(82vw,640px)] rounded-full border border-dashed border-[#D1232B]/25" />
        </div>
      )}

      {/* Optical Corner Reticles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 z-[5] hidden sm:inset-6 md:block"
      >
        <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-[#D1232B]/45" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-[#D1232B]/45" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#2D303B]" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#2D303B]" />
      </div>

      {/* =========================================================
          DESKTOP & TABLET STAGE (>= 768px)
         ========================================================= */}
      <div className="relative z-10 hidden min-h-[calc(100dvh-72px)] flex-col justify-end pb-8 pt-4 md:flex lg:pb-10">
        {/* Centered Giant Back Nameplate */}
        <div className="pointer-events-none absolute inset-0 z-[12] flex -translate-y-[8%] items-center justify-center px-2 lg:-translate-y-[6%]">
          <div
            ref={nameStageRef}
            className="w-full transition-transform duration-300 ease-out will-change-transform"
          >
            <h1 className="m-0 flex justify-center p-0 text-center" aria-label={profile.name}>
              <CyberpunkGlitchNameplate
                name={profile.name}
                roleLabel={profile.roleTitle || "Applied AI Engineer"}
                isPreview={isPreview}
              />
            </h1>
          </div>
        </div>

        {/* Center Foreground Cutout Portrait */}
        <div
          ref={portraitWrapRef}
          className="portrait-stage-mask pointer-events-none absolute inset-x-0 bottom-0 top-[8%] z-[20] flex items-end justify-center transition-transform duration-200 ease-out will-change-transform lg:top-[9%]"
        >
          <img
            src={heroImgSrc}
            alt={`${profile.name} studio portrait`}
            width={854}
            height={1282}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="hero-cutout-enter h-full max-h-[780px] w-auto object-contain object-bottom [filter:drop-shadow(0_12px_20px_rgba(0,0,0,0.85))]"
          />
        </div>

        {/* Bottom Left AI Editorial Dispatch & Far-Right Quick Actions Capsule */}
        <div className="relative z-[30] mt-auto flex w-full items-end justify-between gap-8 px-5 sm:px-8 lg:px-10">
          <div data-hero-enter>
            <AiEditorialDispatch
              mode={metadata?.aiPulseMode}
              intervalSec={metadata?.aiPulseIntervalSec}
              sources={metadata?.aiPulseSources}
              customItems={metadata?.aiPulseCustomItems}
            />
          </div>

          <div
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#2D303B]/90 bg-[#141519]/96 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
            data-hero-enter
          >
            <a
              href="#projects"
              className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D1232B] px-5 py-2 text-xs font-bold tracking-wide text-white shadow-[0_6px_20px_rgba(209,35,43,0.4)] transition-all hover:bg-[#E52B34]"
            >
              <span>Explore Work</span>
              <span
                aria-hidden="true"
                className="font-mono-tech transition-transform duration-200 group-hover:translate-x-0.5"
              >
                -&gt;
              </span>
            </a>

            <a
              href={resumeHref}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Open Resume PDF"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3.5 py-2 font-mono-tech text-xs font-medium text-[#E6E3DC] transition-colors hover:bg-[#222530] hover:text-[#FF8A8E]"
            >
              <TechLogoBadge
                name="Resume"
                logoUrl="/uploads/tech-logos/resume.svg"
                size="sm"
              />
              <span>Resume</span>
            </a>

            <a
              href={githubLink}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub profile"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 font-mono-tech text-xs font-medium text-[#E6E3DC] transition-colors hover:bg-[#222530] hover:text-[#FF8A8E]"
            >
              <TechLogoBadge
                name="GitHub"
                logoUrl="/uploads/tech-logos/github.svg"
                size="sm"
              />
              <span className="hidden lg:inline">GitHub</span>
            </a>

            <a
              href={linkedinLink}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="LinkedIn profile"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 font-mono-tech text-xs font-medium text-[#E6E3DC] transition-colors hover:bg-[#222530] hover:text-[#FF8A8E]"
            >
              <TechLogoBadge
                name="LinkedIn"
                logoUrl="/uploads/tech-logos/linkedin.svg"
                size="sm"
              />
              <span className="hidden lg:inline">LinkedIn</span>
            </a>
          </div>
        </div>
      </div>

      {/* =========================================================
          MOBILE STAGE (< 768px) — Clean Portrait Above + Large Name & Role Combination BELOW
         ========================================================= */}
      <div className="relative z-10 flex flex-1 flex-col justify-between px-4 pb-7 pt-2 md:hidden">
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="portrait-stage-mask pointer-events-none relative z-[20] flex w-full justify-center">
            <img
              src={heroImgSrc}
              alt={`${profile.name} studio portrait`}
              width={854}
              height={1282}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="hero-cutout-enter h-[min(50dvh,420px)] w-auto max-w-none object-contain object-bottom [filter:drop-shadow(0_10px_20px_rgba(0,0,0,0.88))]"
            />
          </div>

          {/* Mobile Name & Role combination placed cleanly BELOW portrait with increased scale */}
          <div
            data-testid="mobile-hero-identity"
            className="relative z-[25] mt-2 flex w-full flex-col items-center text-center"
          >
            <div role="heading" aria-level={1} className="w-full text-center">
              <CyberpunkGlitchNameplate
                name={profile.name}
                roleLabel={profile.roleTitle || "Applied AI engineer"}
                isPreview={isPreview}
              />
            </div>
            <p className="font-mono-tech mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#FF8A8E]">
              {profile.roleTitle || "Applied AI engineer"}
            </p>
          </div>
        </div>

        {/* Centered Quick Actions Capsule */}
        <div className="relative z-[30] mt-4 flex w-full justify-center">
          <div className="mx-auto inline-flex w-full max-w-[356px] items-center justify-center gap-1 rounded-full border border-[#2D303B]/90 bg-[#141519]/96 p-1.5 shadow-xl">
            <a
              href="#projects"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#D1232B] px-3.5 text-xs font-bold text-white"
            >
              <span>Explore Work</span>
              <span aria-hidden="true">-&gt;</span>
            </a>

            <a
              href={resumeHref}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Open Resume PDF"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-medium text-[#F4F1EA]"
            >
              <TechLogoBadge
                name="Resume"
                logoUrl="/uploads/tech-logos/resume.svg"
                size="sm"
              />
              <span>CV</span>
            </a>

            <a
              href={githubLink}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub"
              className="inline-flex min-h-[42px] min-w-[40px] shrink-0 items-center justify-center rounded-full"
            >
              <TechLogoBadge name="GitHub" logoUrl="/uploads/tech-logos/github.svg" size="sm" />
            </a>

            <a
              href={linkedinLink}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="LinkedIn"
              className="inline-flex min-h-[42px] min-w-[40px] shrink-0 items-center justify-center rounded-full"
            >
              <TechLogoBadge
                name="LinkedIn"
                logoUrl="/uploads/tech-logos/linkedin.svg"
                size="sm"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
