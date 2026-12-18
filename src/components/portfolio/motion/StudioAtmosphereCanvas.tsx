"use client";

import { useEffect, useRef } from "react";

interface StudioAtmosphereCanvasProps {
  className?: string;
  intensity?: number;
}

interface BinaryNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bit: "0" | "1";
  isNode: boolean;
  alpha: number;
  flipTimer: number;
}

/**
 * Instant-loading studio atmosphere combining SSR CSS studio lighting with a
 * lightweight Canvas2D binary & neural telemetry node field (zero heavy Three.js stall).
 */
export function StudioAtmosphereCanvas({
  className = "",
  intensity = 1,
}: StudioAtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    const isMobile = window.innerWidth < 768;
    const dpr = 1;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;

    const resize = () => {
      const nextW = canvas.parentElement?.clientWidth || window.innerWidth;
      const nextH = canvas.parentElement?.clientHeight || window.innerHeight;
      if (nextW === canvas.width && nextH === canvas.height && nextW > 0) return;
      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Minimalist full-background jittered grid covering entire canvas (not only outer edges)
    const count = isMobile ? 24 : 36;
    const cols = isMobile ? 4 : 7;
    const rows = Math.ceil(count / cols);
    const nodes: BinaryNode[] = Array.from({ length: count }, (_, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellW = width / cols;
      const cellH = height / rows;
      return {
        x: (col + 0.25 + Math.random() * 0.5) * cellW,
        y: (row + 0.25 + Math.random() * 0.5) * cellH,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.14 - Math.random() * 0.12,
        bit: idx % 2 === 0 ? "1" : "0",
        isNode: idx % 4 === 0,
        alpha: (0.24 + Math.random() * 0.16) * Math.min(1.15, intensity),
        flipTimer: 70 + Math.random() * 140,
      };
    });

    let mouseX = width / 2;
    let mouseY = height / 2;
    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resize);

    let last = reduceMotion ? Number.NEGATIVE_INFINITY : 0;
    const frameMs = isMobile ? 65 : 50;
    const linkDist = isMobile ? 96 : 126;

    const draw = (now: number) => {
      if (!reduceMotion) rafId = requestAnimationFrame(draw);
      if (!isVisible || document.hidden || now - last < frameMs) return;
      last = now;

      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 12px "IBM Plex Mono", ui-monospace, monospace';

      // Update positions & draw sparse neural node connections on outer zones
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reduceMotion) {
          n.x += n.vx;
          n.y += n.vy;
          n.flipTimer -= 1;
        }
        if (!reduceMotion && n.flipTimer <= 0) {
          n.bit = n.bit === "1" ? "0" : "1";
          n.flipTimer = 80 + Math.random() * 160;
        }

        if (n.y < -18) {
          n.y = height + 18;
        }
        if (n.x < 12) n.x = width - 16;
        if (n.x > width - 12) n.x = 16;

        // Soft attenuation directly over center portrait bust while keeping whole canvas minimalist & visible
        const distX = Math.abs(n.x - width * 0.5) / Math.max(1, width * 0.5);
        const distY = Math.abs(n.y - height * 0.45) / Math.max(1, height * 0.55);
        const centerDist = Math.hypot(distX, distY * 0.7);
        const zoneFade = Math.min(1, Math.max(0.45, centerDist * 0.95));
        const effAlpha = n.alpha * zoneFade;

        if (n.isNode) {
          // Connect nearby neural nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            if (!m.isNode) continue;
            const d = Math.hypot(n.x - m.x, n.y - m.y);
            if (d < linkDist) {
              ctx.strokeStyle = `rgba(209, 35, 43, ${((1 - d / linkDist) * 0.22 * zoneFade).toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          // Cursor highlight near node on desktop + subtle dual crimson/cyan cyber core glow
          const cd = isMobile ? 999 : Math.hypot(n.x - mouseX, n.y - mouseY);
          const isCyanAccent = i % 8 === 0;
          ctx.fillStyle =
            cd < 160
              ? `rgba(0, 229, 255, ${Math.min(0.75, effAlpha + 0.34).toFixed(3)})`
              : isCyanAccent
                ? `rgba(0, 229, 255, ${(effAlpha * 0.72).toFixed(3)})`
                : `rgba(209, 35, 43, ${effAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, cd < 160 ? 2.4 : 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle =
            i % 9 === 0
              ? `rgba(0, 229, 255, ${(effAlpha * 0.45).toFixed(3)})`
              : `rgba(244, 241, 234, ${(effAlpha * 0.72).toFixed(3)})`;
          ctx.fillText(n.bit, n.x, n.y);
        }
      }
    };

    if (reduceMotion) draw(performance.now());
    else rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rim-aura ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
