"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { PortfolioSnapshot } from "@/lib/types";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

const PortfolioContext = createContext<PortfolioSnapshot | null>(null);

export function usePortfolioSnapshot(): PortfolioSnapshot {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolioSnapshot must be used within LivePortfolioShell");
  return ctx;
}

interface LivePortfolioShellProps {
  initialSnapshot: PortfolioSnapshot;
  isPreviewFrame?: boolean;
  disableLiveSse?: boolean;
  children: React.ReactNode;
}

export function LivePortfolioShell({
  initialSnapshot,
  isPreviewFrame = false,
  disableLiveSse = false,
  children,
}: LivePortfolioShellProps) {
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot>(initialSnapshot);

  useEffect(() => {
    setSnapshot(initialSnapshot);
  }, [initialSnapshot]);

  // Instant live auto-update without browser refresh (SSE + BroadcastChannel locally)
  useEffect(() => {
    if (isPreviewFrame || disableLiveSse) return;

    let es: EventSource | null = null;
    let bc: BroadcastChannel | null = null;

    const pullLatest = async () => {
      try {
        const res = await fetch("/api/portfolio", { cache: "no-store" });
        if (res.ok) {
          const next = (await res.json()) as PortfolioSnapshot;
          setSnapshot(next);
        }
      } catch {
        // ignore transient network errors
      }
    };

    try {
      es = new EventSource("/api/portfolio/events");
      es.addEventListener("published", () => {
        void pullLatest();
      });
    } catch {
      // fallback to BroadcastChannel
    }

    try {
      bc = new BroadcastChannel("sabari-portfolio-sync");
      bc.onmessage = (ev) => {
        if (ev.data?.type === "published") {
          void pullLatest();
        }
      };
    } catch {
      // ignore
    }

    return () => {
      es?.close();
      bc?.close();
    };
  }, [isPreviewFrame, disableLiveSse]);

  // Live Studio iframe sync + section auto-focus
  useEffect(() => {
    if (!isPreviewFrame) return;
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data?.type === "STUDIO_SNAPSHOT_SYNC" && ev.data.snapshot) {
        setSnapshot(ev.data.snapshot as PortfolioSnapshot);
      }
      if (ev.data?.type === "STUDIO_SCROLL_SECTION" && typeof ev.data.sectionId === "string") {
        const el = document.getElementById(ev.data.sectionId);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [isPreviewFrame]);

  return (
    <PortfolioContext.Provider value={snapshot}>
      <div className="flex min-h-dvh flex-col bg-[#0B0B0D] text-[#F4F1EA]">
        <SiteHeader
          brandName={snapshot.profile.name}
          navigation={snapshot.navigation}
          previewBasePath={isPreviewFrame ? "/studio/preview" : undefined}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter
          brandName={snapshot.profile.name}
          tagline={snapshot.profile.roleTitle || "Applied AI engineer"}
          contact={snapshot.contact}
          navigation={snapshot.navigation}
        />
      </div>
    </PortfolioContext.Provider>
  );
}
