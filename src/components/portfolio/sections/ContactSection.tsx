"use client";

import { useState } from "react";
import type { ContactSettings, ProfileContent, SiteMetadata } from "@/lib/types";
import { PortraitStage } from "../motion/PortraitStage";
import { TechLogoBadge } from "../shared/TechLogoBadge";

interface ContactSectionProps {
  profile: ProfileContent;
  contact: ContactSettings;
  metadata?: SiteMetadata;
}

export function ContactSection({ profile, contact, metadata }: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const contactPhoto = profile.contactPhotoPath || "/photos/contact-point.webp";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-14 pb-12 pt-14 md:scroll-mt-[72px] md:pb-24 md:pt-28"
    >
      <div className="studio-container">
        {/* Alternating Left Portrait (flush on crimson Contact floor rail) + Right Contact Channels; shown on BOTH desktop & mobile */}
        <div className="relative grid items-end gap-7 rounded-2xl border border-[#262830] border-b-2 border-b-[#D1232B] bg-[#141519] px-5 pb-0 pt-7 sm:px-10 sm:pt-10 md:grid-cols-12 md:gap-8 md:px-12 md:pt-12">
          {/* Left Seated Cutout on Stool facing right toward channels (kept visible on mobile per rule 9) */}
          <div className="order-2 flex min-w-0 items-end justify-center md:order-1 md:col-span-5 md:-mt-20 md:justify-start">
            <PortraitStage
              src={contactPhoto}
              alt="Sabarivasan seated beside contact channels"
              width={875}
              height={1314}
              focalPosition="50% 100%"
              revealDirection="pedestal-rise"
              maskBottom={false}
              scalePct={metadata?.contactImageScale ?? metadata?.sectionImageScale ?? 108}
              imgClassName="object-bottom"
              className="h-[310px] w-[210px] sm:h-[380px] sm:w-[255px] lg:h-[465px] lg:w-[310px]"
            />
          </div>

          {/* Right Contact Email & Auto-Logo Channels */}
          <div
            className="order-1 min-w-0 md:order-2 md:col-span-7 md:pb-12"
            data-desktop-reveal
            data-mobile-reveal
          >
            <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
              04 / Contact
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F4F1EA] sm:text-5xl">
              {contact.headline}
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#A6A39B] sm:mt-4 sm:text-base">
              {contact.subheadline}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7">
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#D1232B] px-5 py-3 font-mono-tech text-xs font-semibold text-white transition-colors hover:bg-[#B81D24] sm:flex-initial sm:text-sm"
              >
                {contact.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="hidden min-h-[48px] items-center justify-center rounded-xl border border-[#3A3D48] bg-[#0B0B0D] px-4 py-3 font-mono-tech text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#38B87C] md:inline-flex"
              >
                {copiedEmail ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="mt-6 grid gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-3">
              {contact.otherLinks.map((lnk) => (
                <a
                  key={lnk.id}
                  href={lnk.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-[#262830] bg-[#0B0B0D] px-3.5 py-3 transition-colors hover:border-[#FF6B70]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <TechLogoBadge name={lnk.platform} logoUrl={lnk.logoUrl} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F4F1EA]">
                        {lnk.platform}
                      </p>
                      <p className="truncate font-mono-tech text-[11px] text-[#8A8780]">
                        {lnk.label}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tech text-xs text-[#7A7E8C] group-hover:text-[#FF8A8E] sm:hidden">
                    -&gt;
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
