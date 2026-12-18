"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type PortraitEntryEffect =
  | "up"
  | "left"
  | "right"
  | "clip"
  | "iris-wipe"
  | "drop-settle"
  | "right-slide"
  | "pedestal-rise";

interface PortraitStageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  focalPosition?: string;
  parallaxY?: number;
  revealDirection?: PortraitEntryEffect;
  maskBottom?: boolean;
  showAura?: boolean;
  scalePct?: number;
  className?: string;
  imgClassName?: string;
}

export function PortraitStage({
  src,
  alt,
  width,
  height,
  priority = false,
  focalPosition = "50% 22%",
  revealDirection = "up",
  maskBottom = false,
  showAura = false,
  scalePct = 100,
  className = "",
  imgClassName = "",
}: PortraitStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      let fromVars: gsap.TweenVars;
      let easeCurve = "power3.out";
      let duration = 0.78;

      switch (revealDirection) {
        case "iris-wipe":
          fromVars = { clipPath: "inset(0 0 100% 0)", scale: 1.08, opacity: 0.25 };
          easeCurve = "power4.out";
          duration = 0.85;
          break;
        case "drop-settle":
          fromVars = { y: -38, rotate: -2.2, scale: 0.96, opacity: 0 };
          easeCurve = "back.out(1.35)";
          duration = 0.8;
          break;
        case "right-slide":
          fromVars = { x: 76, clipPath: "inset(0 0 0 22%)", opacity: 0 };
          easeCurve = "power3.out";
          duration = 0.82;
          break;
        case "pedestal-rise":
          fromVars = { y: 44, scale: 0.94, opacity: 0 };
          easeCurve = "power3.out";
          duration = 0.76;
          break;
        case "left":
          fromVars = { x: -24, opacity: 0.2 };
          break;
        case "right":
          fromVars = { x: 24, opacity: 0.2 };
          break;
        case "clip":
          fromVars = { clipPath: "inset(0 0 16% 0)", opacity: 0.25 };
          break;
        default:
          fromVars = { y: 24, opacity: 0.2 };
      }

      gsap.fromTo(img, fromVars, {
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
        opacity: 1,
        clipPath: "inset(0 0 0% 0%)",
        duration,
        ease: easeCurve,
        force3D: true,
        clearProps: "transform",
        scrollTrigger: priority
          ? undefined
          : {
              trigger: wrap,
              start: "top 88%",
              once: true,
            },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [priority, revealDirection]);

  const scale = Math.max(0.75, Math.min(1.35, scalePct / 100));
  const scaleOrigin = focalPosition.startsWith("0%") ? "bottom left" : "bottom center";

  return (
    <div
      ref={wrapRef}
      style={scale !== 1 ? { transform: `scale(${scale})`, transformOrigin: scaleOrigin } : undefined}
      className={`relative transition-transform duration-300 ${className}`}
    >
      {showAura && <div className="rim-aura pointer-events-none absolute inset-0" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        loading={priority ? "eager" : "lazy"}
        style={{ objectPosition: focalPosition }}
        className={`${maskBottom ? "portrait-stage-mask" : ""} relative z-10 h-full w-full object-contain [filter:drop-shadow(0_16px_26px_rgba(0,0,0,0.78))] ${imgClassName}`}
      />
    </div>
  );
}
