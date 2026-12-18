"use client";

import type {
  AchievementItem,
  EducationItem,
  ExperienceItem,
  ProfileContent,
  SiteMetadata,
} from "@/lib/types";
import { PortraitStage } from "../motion/PortraitStage";
import { TechLogoBadge } from "../shared/TechLogoBadge";

interface AboutSectionProps {
  profile: ProfileContent;
  metadata?: SiteMetadata;
  experiences: ExperienceItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
}

/**
 * Editorial Monograph Format (grounded in DESIGN_RESEARCH.md minimalist essay + open chronology):
 * Replaces crowded 4-box cards with crisp open typography, single-dot timeline,
 * engineering thesis statement, and right-sliding portrait cutout (desktop/tablet only).
 */
export function AboutSection({
  profile,
  metadata,
  experiences,
  education,
  achievements,
}: AboutSectionProps) {
  // Portrait swapped with Skills: wall-leaning cutout slides cleanly along the right edge
  const aboutRightSlidePhoto = profile.aboutPhotoPath || "/photos/skills-downward.webp";
  const resumeHref = encodeURI(profile.resumeUrl || "/Sabarivasan-Resume.pdf");

  return (
    <section
      id="about"
      className="relative scroll-mt-14 overflow-x-clip border-b border-[#262830] bg-[#0B0B0D] py-16 md:scroll-mt-[72px] md:py-24"
    >
      <div className="studio-container relative z-10">
        <div className="grid items-end gap-8 md:grid-cols-12 md:gap-0">
          {/* Left Open Editorial Monograph (zero heavy card boxes) */}
          <div
            className="min-w-0 md:col-span-8 md:pr-8 lg:pr-12"
            data-desktop-reveal
            data-mobile-reveal
          >
            {/* Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262830] pb-5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#D1232B]" aria-hidden="true" />
                <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FF6B70]">
                  About
                </p>
              </div>

              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D1232B] bg-[#D1232B]/14 px-4 py-2 font-mono-tech text-xs font-semibold text-[#F4F1EA] transition-colors hover:bg-[#D1232B] hover:text-white"
              >
                <TechLogoBadge
                  name="Resume"
                  logoUrl="/uploads/tech-logos/resume.svg"
                  size="sm"
                />
                <span>Resume</span>
                <span aria-hidden="true">-&gt;</span>
              </a>
            </div>

            {/* Lead Statement & Readable Narrative Measure */}
            <h2 className="font-display mt-7 text-[clamp(1.85rem,3.8vw,3.1rem)] font-extrabold leading-[1.08] tracking-tight text-[#F4F1EA]">
              {profile.aboutHeadline}
            </h2>

            <div className="mt-6 flex max-w-[62ch] flex-col gap-4 text-[15px] leading-[1.78] text-[#C2BFB8] sm:text-base">
              {profile.aboutParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Two Clean Open Columns separated by Hairlines (Experience Chronology + Engineering Approach) */}
            <div className="mt-10 grid gap-8 border-t border-[#262830] pt-8 sm:grid-cols-2">
              {/* Left Column: Experience & Education Chronology */}
              <div>
                <h3 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                  Background &amp; Credentials
                </h3>
                <div className="mt-4 flex flex-col gap-5 border-l border-[#262830] pl-4">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[20.5px] top-1.5 h-2 w-2 rounded-full bg-[#D1232B]"
                      />
                      <p className="text-sm font-bold text-[#F4F1EA]">{exp.role}</p>
                      <p className="font-mono-tech mt-0.5 text-[11px] text-[#FF8A8E]">
                        {exp.organization}
                        {exp.location ? ` · ${exp.location}` : ""} · {exp.period}
                      </p>
                      {exp.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#A6A39B]">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))}
                  {education.map((edu) => (
                    <div key={edu.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[20.5px] top-1.5 h-2 w-2 rounded-full bg-[#3A3D48]"
                      />
                      <p className="text-sm font-bold text-[#F4F1EA]">{edu.degree}</p>
                      <p className="font-mono-tech text-[11px] text-[#A6A39B]">
                        {edu.institution}
                        {edu.location && <> · {edu.location}</>}
                        {edu.period && <> · {edu.period}</>}
                      </p>
                      {edu.details && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#A6A39B]">
                          {edu.details}
                        </p>
                      )}
                    </div>
                  ))}
                  {achievements.map((ach) => (
                    <div key={ach.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[20.5px] top-1.5 h-2 w-2 rounded-full bg-[#38B87C]"
                      />
                      <p className="text-sm font-bold text-[#F4F1EA]">{ach.title}</p>
                      <p className="font-mono-tech text-[11px] text-[#38B87C]">
                        {ach.issuer} {ach.year ? `· ${ach.year}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Engineering Approach & Focus Areas */}
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                    Engineering Philosophy
                  </h3>
                  <blockquote className="mt-3 border-l-2 border-[#D1232B] pl-4 text-sm italic leading-relaxed text-[#E6E3DC]">
                    &ldquo;
                    {profile.philosophy ||
                      "Understand the problem deeply, make honest architectural trade-offs, and ship systems whose behaviour can be verified."}
                    &rdquo;
                  </blockquote>
                </div>

                {profile.goals && (
                  <div>
                    <h4 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#A6A39B]">
                      Current Focus
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#C2BFB8]">
                      {profile.goals}
                    </p>
                  </div>
                )}

                {profile.interests.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {profile.interests.slice(0, 6).map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-[#262830] bg-[#141519] px-2.5 py-1 font-mono-tech text-[11px] text-[#E6E3DC]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* Right Sliding Wall Anchor Cutout (Desktop/Tablet ONLY per mobile rule) */}
          <div className="relative z-20 hidden items-end justify-start md:col-span-4 md:flex">
            <PortraitStage
              src={aboutRightSlidePhoto}
              alt="Sabarivasan leaning beside the About monograph"
              width={667}
              height={1439}
              focalPosition="0% 100%"
              revealDirection="right-slide"
              maskBottom={true}
              scalePct={metadata?.aboutImageScale ?? metadata?.sectionImageScale ?? 108}
              imgClassName="object-left-bottom"
              className="h-[520px] w-[240px] lg:h-[600px] lg:w-[280px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
