"use client";

import type { RefObject } from "react";
import type { ProfileContent, SiteMetadata, SkillItem } from "@/lib/types";
import { PortraitStage } from "../motion/PortraitStage";
import { TechLogoBadge } from "../shared/TechLogoBadge";

interface SkillsSectionProps {
  profile: ProfileContent;
  metadata?: SiteMetadata;
  skillGroups: [string, SkillItem[]][];
  activeSkillCat: string;
  isPreview: boolean;
  skillsPinRef: RefObject<HTMLElement | null>;
  skillsViewportRef: RefObject<HTMLDivElement | null>;
  skillsHorizRef: RefObject<HTMLDivElement | null>;
  skillsProgressRef: RefObject<HTMLDivElement | null>;
}

export function SkillsSection({
  profile,
  metadata,
  skillGroups,
  activeSkillCat,
  isPreview,
  skillsPinRef,
  skillsViewportRef,
  skillsHorizRef,
  skillsProgressRef,
}: SkillsSectionProps) {
  // Desktop/Tablet portrait perched cleanly atop Left Matrix Dock (hidden on mobile)
  const skillsPhoto = profile.skillsPhotoPath || "/photos/lab-sleeve-roll.webp";
  const kicker = metadata?.skillsKicker || "Skills & Stack";
  const heading = metadata?.skillsHeading || "Technical Domains";

  const flatSkills = skillGroups.flatMap(([, items]) => items);
  const midFlat = Math.ceil(flatSkills.length / 2);
  const marqueeRowA = flatSkills.slice(0, midFlat);
  const marqueeRowB = flatSkills.slice(midFlat);

  return (
    <section
      ref={skillsPinRef}
      id="skills"
      className="scroll-mt-14 overflow-x-clip border-b border-[#262830] bg-[#141519]/30 py-12 md:scroll-mt-[72px] md:py-16"
    >
      <div className="studio-container min-w-0">
        {/* Desktop & Tablet: Seated Cutout perched on LEFT Matrix Dock + Horizontal Track */}
        <div className="hidden items-end gap-7 md:flex">
          <aside className="flex w-[275px] shrink-0 flex-col lg:w-[310px]">
            <div className="relative z-20 -mb-[2px] flex justify-center">
              <PortraitStage
                src={skillsPhoto}
                alt="Sabarivasan seated above the technical domain matrix"
                width={1022}
                height={1290}
                focalPosition="50% 100%"
                revealDirection="drop-settle"
                maskBottom={false}
                className="h-[220px] w-[195px] lg:h-[250px] lg:w-[220px]"
              />
            </div>

            <div className="relative z-10 flex flex-col justify-between rounded-2xl border border-[#262830] border-t-2 border-t-[#D1232B] bg-[#141519] p-5 shadow-[0_-10px_24px_rgba(209,35,43,0.14)] lg:p-6">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                  {kicker}
                </p>
                <h2 className="font-display mt-1.5 text-2xl font-bold leading-tight tracking-tight text-[#F4F1EA]">
                  {heading}
                </h2>
              </div>

              <div className="mt-5">
                <div className="mb-2.5 h-[2px] w-full overflow-hidden rounded-full bg-[#262830]">
                  <div
                    ref={skillsProgressRef}
                    className="h-full w-full origin-left scale-x-0 bg-[#D1232B]"
                  />
                </div>
                <p className="font-mono-tech text-[11px] text-[#A6A39B]">
                  {activeSkillCat || "Technologies"}
                </p>
              </div>
            </div>
          </aside>

          {/* Horizontal Domain Track driven vertically */}
          <div
            ref={skillsViewportRef}
            data-testid="skills-horizontal-track"
            className={`min-w-0 flex-1 self-center ${
              isPreview ? "no-scrollbar overflow-x-auto" : "overflow-hidden"
            }`}
          >
            <div
              ref={skillsHorizRef}
              className="flex w-max items-stretch gap-5 will-change-transform"
            >
              {skillGroups.map(([cat, items], idx) => {
                const active = activeSkillCat === cat;
                return (
                  <article
                    key={cat}
                    data-skill-cat={cat}
                    className={`flex w-[360px] shrink-0 flex-col justify-between rounded-2xl border p-6 transition-colors lg:w-[410px] ${
                      active
                        ? "border-[#D1232B]/70 bg-[#141519]"
                        : "border-[#262830] bg-[#141519]/65"
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3 border-b border-[#262830] pb-4">
                        <h3 className="font-display text-lg font-bold text-[#F4F1EA] sm:text-xl">
                          <span className="font-mono-tech mr-2 text-xs text-[#FF6B70]">
                            {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                          </span>
                          {cat}
                        </h3>
                        <span className="font-mono-tech shrink-0 text-xs text-[#8A8780]">
                          {items.length}
                        </span>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2.5">
                        {items.map((sk) => (
                          <div
                            key={sk.id}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#262830] bg-[#0B0B0D] px-3 py-2 transition-colors hover:border-[#D1232B]"
                          >
                            <TechLogoBadge name={sk.name} logoUrl={sk.logoUrl} size="sm" />
                            <span className="text-xs font-medium text-[#F4F1EA] sm:text-sm">
                              {sk.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile View (< 768px): Open Canvas Header + Slow Continuous Marquee + Domain Badges */}
        <div className="flex flex-col gap-5 md:hidden">
          <div className="flex items-end justify-between gap-2 border-l-2 border-[#D1232B] pl-3.5">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#FF6B70]">
                {kicker}
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F4F1EA]">
                {heading}
              </h2>
            </div>
            <span className="rounded-full border border-[#2D303B] bg-[#0B0B0D] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#A6A39B]">
              {flatSkills.length} Tools
            </span>
          </div>

          {/* Open-Canvas Slow Auto-Scrolling Marquee Rows */}
          {flatSkills.length > 0 && (
            <div className="mobile-marquee-wrap -mx-5 flex flex-col gap-2.5 overflow-hidden py-1">
              <div className="mobile-marquee-left gap-2.5">
                {[...marqueeRowA, ...marqueeRowA].map((sk, idx) => (
                  <div
                    key={`m1-${sk.id}-${idx}`}
                    className="flex shrink-0 items-center gap-2 rounded-lg border border-[#262830]/80 bg-[#0B0B0D]/80 px-3 py-2"
                  >
                    <TechLogoBadge name={sk.name} logoUrl={sk.logoUrl} size="sm" />
                    <span className="whitespace-nowrap text-xs font-medium text-[#F4F1EA]">
                      {sk.name}
                    </span>
                  </div>
                ))}
              </div>
              {marqueeRowB.length > 0 && (
                <div className="mobile-marquee-right gap-2.5">
                  {[...marqueeRowB, ...marqueeRowB].map((sk, idx) => (
                    <div
                      key={`m2-${sk.id}-${idx}`}
                      className="flex shrink-0 items-center gap-2 rounded-lg border border-[#262830]/80 bg-[#0B0B0D]/80 px-3 py-2"
                    >
                      <TechLogoBadge name={sk.name} logoUrl={sk.logoUrl} size="sm" />
                      <span className="whitespace-nowrap text-xs font-medium text-[#D8D4CC]">
                        {sk.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Crisp Domain Categorized Pill Deck */}
          <div className="flex flex-col divide-y divide-[#222530] border-t border-[#222530] pt-1">
            {skillGroups.map(([cat, items], idx) => (
              <div key={cat} className="flex flex-col gap-2 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FF8A8E]">
                    {idx + 1 < 10 ? `0${idx + 1}` : idx + 1} · {cat}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#7A7E8C]">
                    {items.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((sk) => (
                    <span
                      key={sk.id}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#252834] bg-[#0B0B0D]/85 px-2.5 py-1 text-[11px] font-medium text-[#E6E3DC]"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
