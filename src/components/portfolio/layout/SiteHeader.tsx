"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavigationItem } from "@/lib/types";

interface SiteHeaderProps {
  brandName: string;
  navigation: NavigationItem[];
  previewBasePath?: string;
}

export function SiteHeader({
  brandName,
  navigation,
  previewBasePath,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [activeHash, setActiveHash] = useState("#home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    const ids = ["home", "projects", "skills", "about", "contact"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveHash(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.15, 0.4, 0.7] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visibleNav = navigation
    .filter((n) => n.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <header className="sticky top-0 z-40 border-b border-[#262830]/90 bg-[#0B0B0D]/96">
      <div className="studio-container flex h-14 min-w-0 items-center justify-between gap-2 md:h-[72px] md:gap-4">
        <Link
          href={previewBasePath || "/#home"}
          onClick={() => setMobileMenuOpen(false)}
          className="font-display inline-flex min-h-[44px] min-w-0 items-center gap-2 text-sm font-extrabold tracking-tight text-[#F4F1EA] transition-colors hover:text-[#FF6B70] sm:text-base md:gap-2.5 md:text-lg"
        >
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#D1232B]"
            aria-hidden="true"
          />
          <span className="truncate">{brandName}</span>
        </Link>

        {/* Desktop & Tablet Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {visibleNav.map((item) => {
            const hashPart = item.href.includes("#")
              ? `#${item.href.split("#")[1]}`
              : item.href === "/"
                ? "#home"
                : "";
            const isActive =
              pathname === "/"
                ? activeHash === hashPart
                : item.href.includes("projects") && pathname.startsWith("/projects");

            const resolvedHref = previewBasePath
              ? `${previewBasePath}${hashPart}`
              : item.href;

            return (
              <Link
                key={item.id}
                href={resolvedHref}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#141519] text-[#FF6B70]"
                    : "text-[#A6A39B] hover:bg-[#141519]/70 hover:text-[#F4F1EA]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Proper Mobile Navigation Toggle */}
        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#FF6B70]">
            {pathname === "/" ? activeHash.replace("#", "") : pathname.split("/")[1] || "work"}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#2D303B] bg-[#141519] px-2.5 text-[#F4F1EA] transition-colors hover:border-[#D1232B]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {mobileMenuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Bar */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile top navigation"
          className="border-t border-[#262830] bg-[#0B0B0D]/98 px-5 py-3 shadow-2xl md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#222530]">
            {visibleNav.map((item) => {
              const hashPart = item.href.includes("#")
                ? `#${item.href.split("#")[1]}`
                : item.href === "/"
                  ? "#home"
                  : "";
              const isActive = pathname === "/" && activeHash === hashPart;
              const resolvedHref = previewBasePath
                ? `${previewBasePath}${hashPart}`
                : item.href;

              return (
                <Link
                  key={item.id}
                  href={resolvedHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-[46px] items-center justify-between py-2.5 text-sm font-medium transition-colors ${
                    isActive ? "text-[#FF6B70]" : "text-[#E6E3DC]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-[#D1232B]" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
