"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PortfolioSnapshot } from "@/lib/types";
import { AboutSection } from "../sections/AboutSection";
import { ContactSection } from "../sections/ContactSection";
import { HeroSection } from "../sections/HeroSection";
import { ProjectsSection } from "../sections/ProjectsSection";
import { SkillsSection } from "../sections/SkillsSection";

interface SingleScrollPortfolioProps {
  snapshot: PortfolioSnapshot;
  isPreview?: boolean;
}

/**
 * Integrates the 5 ordered sections (Home -> Projects -> Skills -> About -> Contact)
 * with unified GSAP ScrollTrigger orchestration (including vertical-to-horizontal Skills traversal).
 */
export function SingleScrollPortfolio({
  snapshot,
  isPreview = false,
}: SingleScrollPortfolioProps) {
  const {
    profile,
    experiences,
    education,
    achievements,
    skills,
    projects,
    contact,
    metadata,
  } = snapshot;

  const [activeSkillCat, setActiveSkillCat] = useState<string>("");

  const rootRef = useRef<HTMLDivElement>(null);
  const skillsPinRef = useRef<HTMLElement>(null);
  const skillsViewportRef = useRef<HTMLDivElement>(null);
  const skillsHorizRef = useRef<HTMLDivElement>(null);
  const skillsProgressRef = useRef<HTMLDivElement>(null);

  const skillGroups = useMemo(() => {
    const map = new Map<string, typeof skills>();
    for (const sk of skills) {
      if (!sk.isVisible) continue;
      const arr = map.get(sk.category) || [];
      arr.push(sk);
      map.set(sk.category, arr);
    }
    return Array.from(map.entries());
  }, [skills]);

  useEffect(() => {
    if (!activeSkillCat && skillGroups.length > 0) {
      setActiveSkillCat(skillGroups[0][0]);
    } else if (
      activeSkillCat &&
      !skillGroups.some(([c]) => c === activeSkillCat) &&
      skillGroups[0]
    ) {
      setActiveSkillCat(skillGroups[0][0]);
    }
  }, [activeSkillCat, skillGroups]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      gsap.fromTo(
        "[data-hero-enter]",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.09, ease: "power3.out" }
      );

      const pinEl = skillsPinRef.current;
      const viewportEl = skillsViewportRef.current;
      const trackEl = skillsHorizRef.current;
      const progressEl = skillsProgressRef.current;

      mm.add("(min-width: 768px)", () => {
        if (!isPreview && pinEl && viewportEl && trackEl) {
          const getDistance = () =>
            Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);

          gsap.to(trackEl, {
            x: () => -getDistance(),
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: pinEl,
              pin: true,
              scrub: 0.45,
              fastScrollEnd: true,
              start: "top top+=72",
              end: () => `+=${Math.max(getDistance(), 480)}`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onUpdate: (self) => {
                if (progressEl) {
                  progressEl.style.transform = `scaleX(${self.progress})`;
                }
                if (skillGroups.length > 0) {
                  const idx = Math.min(
                    skillGroups.length - 1,
                    Math.round(self.progress * (skillGroups.length - 1))
                  );
                  const cat = skillGroups[idx]?.[0];
                  if (cat) setActiveSkillCat(cat);
                }
              },
            },
          });
        }
      });

      gsap.utils.toArray<HTMLElement>("[data-project-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            force3D: true,
            clearProps: "transform",
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          }
        );
      });

      mm.add("(min-width: 768px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-desktop-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: "power3.out",
              force3D: true,
              clearProps: "transform",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }
          );
        });
      });

      mm.add("(max-width: 767px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-mobile-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 16, opacity: 0.15 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: "power3.out",
              force3D: true,
              clearProps: "transform",
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            }
          );
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [skillGroups.length, isPreview]);

  const mainProjects = useMemo(() => {
    const visibleProjs = projects.filter((p) => p.isVisible);
    const featuredProjs = visibleProjs.filter((p) => p.isFeatured);
    return (featuredProjs.length > 0 ? featuredProjs : visibleProjs).slice(0, 4);
  }, [projects]);

  return (
    <div ref={rootRef}>
      <HeroSection
        profile={profile}
        contact={contact}
        metadata={metadata}
        isPreview={isPreview}
      />

      <ProjectsSection
        profile={profile}
        metadata={metadata}
        mainProjects={mainProjects}
        totalWorkCount={projects.filter((p) => p.isVisible).length}
      />

      <SkillsSection
        profile={profile}
        metadata={metadata}
        skillGroups={skillGroups}
        activeSkillCat={activeSkillCat}
        isPreview={isPreview}
        skillsPinRef={skillsPinRef}
        skillsViewportRef={skillsViewportRef}
        skillsHorizRef={skillsHorizRef}
        skillsProgressRef={skillsProgressRef}
      />

      <AboutSection
        profile={profile}
        metadata={metadata}
        experiences={experiences}
        education={education}
        achievements={achievements}
      />

      <ContactSection profile={profile} contact={contact} metadata={metadata} />
    </div>
  );
}
