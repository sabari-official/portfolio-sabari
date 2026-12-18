"use client";

import Link from "next/link";
import type { ContactSettings, NavigationItem } from "@/lib/types";
import { TechLogoBadge } from "../shared/TechLogoBadge";

interface SiteFooterProps {
  brandName: string;
  tagline: string;
  contact: ContactSettings;
  navigation: NavigationItem[];
}

export function SiteFooter({
  brandName,
  tagline,
  contact,
  navigation,
}: SiteFooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const visibleNav = navigation
    .filter((n) => n.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <footer className="border-t border-[#262830] bg-[#0B0B0D] pb-24 pt-14 md:pb-14">
      <div className="studio-container">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Scroll back to top"
                className="group relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2D303B] bg-gradient-to-br from-[#191B22] to-[#0B0C10] shadow-[0_6px_18px_rgba(209,35,43,0.16)] transition-all hover:border-[#D1232B] hover:shadow-[0_0_22px_rgba(209,35,43,0.32)]"
              >
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 36 36"
                  fill="none"
                  aria-hidden="true"
                  className="transition-transform duration-500 group-hover:rotate-90"
                >
                  <polygon
                    points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5"
                    stroke="#D1232B"
                    strokeWidth="1.6"
                  />
                  <line x1="18" y1="3" x2="18" y2="9" stroke="#FF8A8E" strokeWidth="1.5" />
                  <line x1="18" y1="27" x2="18" y2="33" stroke="#FF8A8E" strokeWidth="1.5" />
                  <line x1="5" y1="18" x2="11" y2="18" stroke="#FF8A8E" strokeWidth="1.5" />
                  <line x1="25" y1="18" x2="31" y2="18" stroke="#FF8A8E" strokeWidth="1.5" />
                  <polygon points="18,12 24,18 18,24 12,18" fill="#D1232B" />
                  <circle cx="18" cy="18" r="2.2" fill="#F4F1EA" />
                </svg>
              </button>
              <div>
                <p className="font-display text-lg font-extrabold text-[#F4F1EA]">
                  {brandName}
                </p>
                <p className="text-sm text-[#A6A39B]">{tagline}</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#8A8780]">
              Navigation
            </p>
            <ul className="mt-3 flex flex-col gap-1.5">
              {visibleNav.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[36px] items-center text-sm text-[#A6A39B] transition-colors hover:text-[#F4F1EA]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#8A8780]">
              Direct Channels
            </p>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex min-h-[38px] items-center gap-2.5 text-[#F4F1EA] transition-colors hover:text-[#FF6B70]"
                >
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#262830] bg-[#141519] text-[#FF6B70]"
                    aria-hidden="true"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <span className="truncate">{contact.email}</span>
                </a>
              </li>
              {contact.otherLinks.map((lnk) => (
                <li key={lnk.id}>
                  <a
                    href={lnk.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-[38px] items-center gap-2.5 text-[#A6A39B] transition-colors hover:text-[#F4F1EA]"
                  >
                    <TechLogoBadge name={lnk.platform} logoUrl={lnk.logoUrl} size="sm" />
                    <span>{lnk.platform}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#262830] pt-6 text-xs text-[#8A8780] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {brandName}.
          </p>
        </div>
      </div>
    </footer>
  );
}
