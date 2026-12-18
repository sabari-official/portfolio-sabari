"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AiPulseItem } from "@/app/api/ai-pulse/route";
import { fetchAiPulseItems } from "@/lib/ai-pulse-client";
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
  "0 -1px 0 rgba(255, 255, 255, 0.58)",
  "0 1px 0 #d4cfc7",
  "0 2px 0 #aaa49b",
  "0 3px 0 #807971",
  "0 4px 0 #5c1921",
  "0 5px 0 #3f1016",
  "0 6px 0 #26090d",
  "0 16px 32px rgba(209, 35, 43, 0.48)",
].join(", ");

const ROLE_DEPTH_SHADOW = [
  "0 -1px 0 rgba(255, 212, 215, 0.55)",
  "0 1px 0 #ff4d57",
  "0 2px 0 #d1232b",
  "0 3px 0 #9c171f",
  "0 4px 0 #660d14",
  "0 5px 0 #3b070b",
  "-2px 0 0 rgba(0, 229, 255, 0.32)",
  "0 14px 28px rgba(209, 35, 43, 0.5)",
].join(", ");

const CYBER_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#$%&*";

/**
 * Automatic 3D Cyberpunk Glitch Nameplate (desktop & mobile).
 * Purely timer-driven with cipher scramble & chromatic slice glitch
 * between Name (Bitcount Grid Double) <-> Role (Black Ops One) so mouse
 * movement over the Hero never removes or hides the name prematurely.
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
  const animTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplayText(activeTargetRef.current ? targetHover : targetDefault);
  }, [targetDefault, targetHover]);

  const runGlitchTransition = (nextMorphed: boolean) => {
    if (activeTargetRef.current === nextMorphed) return;
    activeTargetRef.current = nextMorphed;
    const finalText = nextMorphed ? targetHover : targetDefault;

    if (animTimerRef.current) {
      window.clearInterval(animTimerRef.current);
      animTimerRef.current = null;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIsMorphed(nextMorphed);
      setDisplayText(finalText);
      return;
    }

    setIsGlitching(true);
    setIsMorphed(nextMorphed);

    let frame = 0;
    const totalFrames = 10;
    animTimerRef.current = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        if (animTimerRef.current) {
          window.clearInterval(animTimerRef.current);
          animTimerRef.current = null;
        }
        setDisplayText(finalText);
        setIsGlitching(false);
        return;
      }

      const resolvedCount = Math.floor((frame / totalFrames) * finalText.length);
      let scrambled = "";
      for (let i = 0; i < finalText.length; i++) {
        const ch = finalText[i];
        if (ch === " ") {
          scrambled += " ";
        } else if (i < resolvedCount) {
          scrambled += ch;
        } else {
          scrambled += CYBER_GLYPHS[(frame * 7 + i * 13) % CYBER_GLYPHS.length];
        }
      }
      setDisplayText(scrambled);
    }, 36);
  };

  // Initial mount glitch flash + automatic timed cycle on BOTH desktop and mobile
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setIsGlitching(true);
    const introOff = window.setTimeout(() => setIsGlitching(false), 450);

    if (isPreview) {
      return () => window.clearTimeout(introOff);
    }

    const cycleTimer = window.setInterval(() => {
      runGlitchTransition(!activeTargetRef.current);
    }, 3800);

    return () => {
      window.clearTimeout(introOff);
      window.clearInterval(cycleTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPreview, targetDefault, targetHover]);

  useEffect(() => {
    return () => {
      if (animTimerRef.current) window.clearInterval(animTimerRef.current);
    };
  }, []);

  return (
    <div
      data-testid="hero-glitch-nameplate"
      className="pointer-events-none relative mx-auto flex min-h-[60px] w-full max-w-[97vw] select-none items-center justify-center sm:min-h-[124px] md:max-w-[92vw]"
    >
      <span
        data-text={displayText}
        className={`cyber-glitch-text ${isGlitching ? "is-glitching" : ""} block text-center leading-[0.92] transition-colors duration-200 ${
          isMorphed
            ? "font-hero-role whitespace-normal text-[clamp(1.75rem,7.6vw,3.1rem)] font-normal tracking-[0.02em] text-[#FF8A8E] sm:whitespace-nowrap md:text-[clamp(3.1rem,5.6vw,4.9rem)] md:tracking-[0.04em] lg:text-[clamp(4.1rem,6vw,6.4rem)] xl:text-[clamp(4.9rem,6.4vw,7.4rem)]"
            : "font-hero-name whitespace-nowrap text-[clamp(2.35rem,11.2vw,4.45rem)] font-black tracking-[0.04em] text-[#F4F1EA] md:text-[clamp(4.8rem,9.4vw,7.6rem)] md:tracking-[0.06em] lg:text-[clamp(6.6rem,10.2vw,11.2rem)] xl:text-[clamp(7.8rem,11vw,12.6rem)]"
        }`}
        style={{
          textShadow: isMorphed ? ROLE_DEPTH_SHADOW : CYBER_DEPTH_SHADOW,
          transform: "perspective(900px) rotateX(6deg)",
        }}
      >
        {displayText}
      </span>
    </div>
  );
}

/** Live tech and AI line panel. Each browser session skips every line it has already shown. */
function TechAiTaglineDispatch({
  compact = false,
  testId = "ai-editorial-dispatch",
}: {
  compact?: boolean;
  testId?: string;
}) {
  const [items, setItems] = useState<AiPulseItem[]>([]);
  const [index, setIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const requestInFlight = useRef(false);
  const seenLines = useRef(new Set<string>());
  const currentIndex = useRef(0);

  const loadQuotes = useCallback(() => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setIsLoading(true);
    setIsUnavailable(false);
    setItems([]);
    setIndex(0);
    currentIndex.current = 0;
    fetchAiPulseItems()
      .then((nextItems) => {
        const freshItems = nextItems.filter((item) => {
          const key = item.title.trim().toLowerCase().replace(/\s+/g, " ");
          return key.length > 0 && !seenLines.current.has(key);
        });
        if (freshItems.length === 0) {
          setIsUnavailable(true);
          return;
        }
        const shuffled = [...freshItems];
        for (let i = shuffled.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        for (const item of shuffled) {
          seenLines.current.add(item.title.trim().toLowerCase().replace(/\s+/g, " "));
        }
        setItems(shuffled);
        setIndex(0);
      })
      .catch(() => setIsUnavailable(true))
      .finally(() => {
        requestInFlight.current = false;
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    loadQuotes();
  }, [loadQuotes]);

  const advanceLine = useCallback(() => {
    if (items.length === 0) {
      loadQuotes();
      return;
    }
    const nextIndex = currentIndex.current + 1;
    if (nextIndex < items.length) {
      currentIndex.current = nextIndex;
      setIndex(nextIndex);
      return;
    }
    loadQuotes();
  }, [items.length, loadQuotes]);

  useEffect(() => {
    const timer = window.setInterval(advanceLine, 60_000);
    return () => window.clearInterval(timer);
  }, [advanceLine]);

  const current = items[index];
  const quoteText = current?.title || (
    isLoading
      ? "Fetching a fresh tech / AI line from the web…"
      : "A new tech / AI line is temporarily unavailable."
  );

  return (
    <div
      data-testid={testId}
      aria-live="polite"
      className={
        compact
          ? "mx-auto flex w-full max-w-[360px] flex-col items-center text-center"
          : "relative flex min-h-[106px] max-w-[510px] items-center border-l-[3px] border-[#D1232B] pl-4 pr-1"
      }
    >
      <div className={compact ? "w-full" : "min-w-0 max-w-[390px] pr-2"}>
        <div className={`flex items-center gap-2 ${compact ? "justify-center" : ""}`}>
          <span className="h-[2px] w-4 bg-[#D1232B]" aria-hidden="true" />
          <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF8A8E] sm:text-[11px]">
            Tech / AI line
          </span>
        </div>
        <p className="mt-2 font-display text-lg font-bold leading-[1.24] tracking-tight text-[#F4F1EA] sm:text-xl lg:text-[1.42rem]">
          {quoteText}
        </p>
        <div className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[9px] text-[#8D8F98] ${compact ? "justify-center" : ""}`}>
          {current?.author && <span>— {current.author}</span>}
          {current && (
            <a href={current.url} target="_blank" rel="noreferrer noopener" className="text-[#FF8A8E] underline decoration-[#FF8A8E]/40 underline-offset-2 hover:text-white">
              Source · {current.sourceName}
            </a>
          )}
          {current && (
            <button
              type="button"
              onClick={advanceLine}
              className="min-h-8 rounded-full border border-[#30333D] px-2.5 text-[#BDB9B2] transition-colors hover:border-[#D1232B] hover:text-white"
            >
              Next line ↗
            </button>
          )}
          {isUnavailable && (
            <button
              type="button"
              onClick={loadQuotes}
              className="min-h-8 rounded-full border border-[#30333D] px-2.5 text-[#BDB9B2] transition-colors hover:border-[#D1232B] hover:text-white"
            >
              Try again
            </button>
          )}
        </div>
      </div>

      {!compact && (
        <svg className="ai-workflow-object ml-auto hidden h-[92px] w-[112px] shrink-0 sm:block" viewBox="0 0 190 128" fill="none" aria-hidden="true">
          <path d="m21 88 48 26 101-55-48-26L21 88Z" fill="#15171D" stroke="#343743" />
          <path d="m37 76 32 18 77-42-32-18-77 42Z" fill="#1C1D24" stroke="#D1232B" strokeOpacity=".75" />
          <path d="m51 67 18 10 48-27-18-10-48 27Z" fill="#252630" stroke="#FF6B70" strokeOpacity=".8" />
          <path d="m69 93 0-25m48 0V51m-48 17 48 0m0 0 29-16" stroke="#FF6B70" strokeOpacity=".7" strokeDasharray="3 4" />
          <circle cx="69" cy="66" r="5" fill="#FF6B70" />
          <circle cx="117" cy="51" r="5" fill="#D1232B" />
          <circle cx="146" cy="51" r="4" fill="#38B87C" />
          <path d="m63 36 14-8 13 7-14 8-13-7Z" fill="#202129" stroke="#3A3D48" />
          <path d="m119 91 14-8 13 7-14 8-13-7Z" fill="#202129" stroke="#3A3D48" />
          <path d="M20 105h34m95-8h22" stroke="#6C6F7B" strokeOpacity=".55" />
          <path d="m30 20 4 4 8-9" stroke="#38B87C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="34" cy="20" r="10" stroke="#38B87C" strokeOpacity=".35" />
        </svg>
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
  const [isCenterFocus, setIsCenterFocus] = useState(false);
  const heroImgSrc = profile.heroPhotoPath || "/photos/hero-portrait.webp";
  const heroScale = Math.max(0.75, Math.min(1.35, (metadata?.heroImageScale ?? 108) / 100));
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
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
      targetX = (relX - 0.5) * 2;
      targetY = (relY - 0.5) * 2;

      const inCenter = Math.abs(relX - 0.5) < 0.24 && relY > 0.12 && relY < 0.82;
      setIsCenterFocus((prev) => (prev === inCenter ? prev : inCenter));

      if (!rafId) rafId = requestAnimationFrame(commit);
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      setIsCenterFocus(false);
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

      {/* Cyberpunk Laser Scan Sweep (zero background circles or grid) */}
      {!isPreview && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[4] overflow-hidden"
        >
          <div className="hero-laser-scan h-[2px] w-full bg-gradient-to-r from-transparent via-[#D1232B]/70 to-transparent shadow-[0_0_18px_rgba(209,35,43,0.65)]" />
        </div>
      )}

      {/* Optical Corner Reticles with Pulsing Cyber LEDs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-[5] sm:inset-6"
      >
        <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-[#D1232B]/55" />
        <span className="absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-[#D1232B] animate-pulse" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-[#D1232B]/55" />
        <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#00E5FF]/70 animate-pulse" />
        <span className="hidden md:block absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#2D303B]" />
        <span className="hidden md:block absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#2D303B]" />
      </div>

      {/* =========================================================
          DESKTOP & TABLET STAGE (>= 768px)
         ========================================================= */}
      <div className="relative z-10 hidden min-h-[calc(100dvh-72px)] flex-col justify-end pb-8 pt-4 md:flex lg:pb-10">
        {/* Centered Giant Nameplate (brings Name/Role to FRONT & slightly down below face when cursor enters center) */}
        <div
          data-testid="desktop-hero-name-layer"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center px-2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCenterFocus
              ? "z-[28] translate-y-[11%] scale-[1.02] lg:translate-y-[12%]"
              : "z-[12] -translate-y-[8%] scale-100 lg:-translate-y-[6%]"
          }`}
        >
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

        {/* Center Cutout Portrait (recedes smoothly BEHIND Name/Role when cursor enters center) */}
        <div
          ref={portraitWrapRef}
          data-testid="desktop-hero-portrait-layer"
          className={`pointer-events-none absolute inset-0 flex items-end justify-center pt-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform lg:pt-4 ${
            isCenterFocus ? "z-[14] scale-[0.95] opacity-75" : "z-[20] scale-100 opacity-100"
          }`}
        >
          <div className="flex h-full w-full items-end justify-center">
            <img
              src={heroImgSrc}
              alt={`${profile.name} studio portrait`}
              width={854}
              height={1282}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              style={{
                height: `${Math.min(93, Math.round(78 * heroScale))}%`,
                maxHeight: `${Math.round(760 * heroScale)}px`,
              }}
              className="portrait-stage-mask hero-cutout-enter w-auto object-contain object-bottom transition-[height] duration-300 [filter:drop-shadow(0_12px_20px_rgba(0,0,0,0.85))]"
            />
          </div>
        </div>

        {/* Bottom Left AI Editorial Dispatch & Far-Right Quick Actions Capsule */}
        <div className="relative z-[30] mt-auto flex w-full items-end justify-between gap-8 px-5 sm:px-8 lg:px-10">
          <div data-hero-enter>
            <TechAiTaglineDispatch />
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
        <div className="flex flex-1 flex-col items-center justify-center pt-1">
          <div className="pointer-events-none relative z-[20] flex w-full justify-center">
            <img
              src={heroImgSrc}
              alt={`${profile.name} studio portrait`}
              width={854}
              height={1282}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              style={{
                height: `min(${Math.min(54, Math.round(48 * heroScale))}dvh, ${Math.round(440 * heroScale)}px)`,
              }}
              className="portrait-stage-mask hero-cutout-enter w-auto max-w-none object-contain object-bottom transition-[height] duration-300 [filter:drop-shadow(0_10px_20px_rgba(0,0,0,0.88))]"
            />
          </div>

          {/* Mobile Nameplate cleanly BELOW portrait (automatic + interactive glitch; no separate duplicate role subtitle) */}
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
          </div>
        </div>

        {/* Centered Quick Actions Capsule */}
        <div className="relative z-[30] mt-4 flex w-full justify-center">
          <div className="mx-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-[#2D303B]/90 bg-[#141519]/96 p-1.5 shadow-xl">
            <a
              href="#projects"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#D1232B] px-4 text-xs font-bold text-white"
            >
              <span>Explore Work</span>
              <span aria-hidden="true">-&gt;</span>
            </a>

            <a
              href={resumeHref}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Open Resume PDF"
              className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-full hover:bg-[#222530]"
            >
              <TechLogoBadge
                name="Resume"
                logoUrl="/uploads/tech-logos/resume.svg"
                size="sm"
              />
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

        <div className="relative z-[30] mt-5 w-full px-2">
          <TechAiTaglineDispatch
            testId="mobile-ai-editorial-dispatch"
          />
        </div>
      </div>
    </section>
  );
}
