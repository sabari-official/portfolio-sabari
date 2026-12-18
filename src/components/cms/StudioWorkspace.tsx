"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@/app/studio/studio-theme.css";
import { fetchLiveAiPulseWithFallback } from "@/lib/ai-pulse-client";
import type {
  ContentVersionRecord,
  MediaAsset,
  PortfolioSnapshot,
  SocialLinkItem,
} from "@/lib/types";
import { LivePreviewPane } from "./preview/LivePreviewPane";
import { MediaLibraryManager } from "./editors/MediaLibraryManager";
import { ProjectsManager } from "./editors/ProjectsManager";
import { SkillsManager } from "./editors/SkillsManager";
import { TechLogoBadge } from "../portfolio/shared/TechLogoBadge";

interface StudioWorkspaceProps {
  adminEmail: string;
  initialDraft: PortfolioSnapshot;
  initialPublished: PortfolioSnapshot;
  initialMedia: MediaAsset[];
  initialVersions: ContentVersionRecord[];
  initialMessages?: unknown[];
}

type StudioSection =
  | "overview"
  | "identity"
  | "experience"
  | "skills"
  | "work"
  | "contact"
  | "media"
  | "navigation"
  | "versions";

type PortalLayoutMode = "split" | "editor" | "preview";

function broadcastLivePublish() {
  try {
    const bc = new BroadcastChannel("sabari-portfolio-sync");
    bc.postMessage({ type: "published", ts: Date.now() });
    bc.close();
  } catch {
    // ignore if unsupported
  }
}

function StudioModuleIcon({ id }: { id: StudioSection }) {
  const common = {
    width: 15,
    height: 15,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "shrink-0",
    "aria-hidden": true as const,
  };
  switch (id) {
    case "overview":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "identity":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
    case "work":
      return (
        <svg {...common}>
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
        </svg>
      );
    case "skills":
      return (
        <svg {...common}>
          <path d="m8 6-6 6 6 6" />
          <path d="m16 6 6 6-6 6" />
          <path d="m13 4-2 16" />
        </svg>
      );
    case "experience":
      return (
        <svg {...common}>
          <path d="M12 6v6l4 2" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case "contact":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case "media":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9" r="1.5" />
          <path d="m21 15-5-4-6 6-3-3-4 4" />
        </svg>
      );
    case "navigation":
      return (
        <svg {...common}>
          <path d="M4 12h16" />
          <path d="M4 6h16" />
          <path d="M4 18h10" />
        </svg>
      );
    case "versions":
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
  }
}

export function StudioWorkspace({
  adminEmail,
  initialDraft,
  initialPublished,
  initialMedia,
  initialVersions,
}: StudioWorkspaceProps) {
  const router = useRouter();
  const [section, setSection] = useState<StudioSection>("overview");
  const [layoutMode, setLayoutMode] = useState<PortalLayoutMode>("split");
  const [studioTheme, setStudioTheme] = useState<"dark" | "light">("dark");
  const [autoPublish, setAutoPublish] = useState(true);

  const [draft, setDraft] = useState<PortfolioSnapshot>(initialDraft);
  const [published, setPublished] = useState<PortfolioSnapshot>(initialPublished);
  const [media, setMedia] = useState<MediaAsset[]>(initialMedia);
  const [versions, setVersions] = useState<ContentVersionRecord[]>(initialVersions);

  const [savingState, setSavingState] = useState<"idle" | "saving" | "saved" | "error">("saved");
  const [statusMsg, setStatusMsg] = useState("Studio OS Ready");
  const [changeLog, setChangeLog] = useState<
    Array<{ id: string; text: string; time: string; xp: number }>
  >([]);
  const [sessionXp, setSessionXp] = useState(120);
  const [xpToast, setXpToast] = useState<{ id: number; label: string } | null>(null);
  const [focusTagInput, setFocusTagInput] = useState("");
  const [publishing, setPublishing] = useState(false);

  const grantXp = useCallback((amount: number, reason: string) => {
    setSessionXp((x) => x + amount);
    setXpToast({ id: Date.now(), label: `+${amount} XP · ${reason}` });
  }, []);

  useEffect(() => {
    if (!xpToast) return;
    const t = setTimeout(() => setXpToast(null), 2400);
    return () => clearTimeout(t);
  }, [xpToast]);

  const { readinessPercent, rankTitle, achievements } = useMemo(() => {
    const featuredProjects = draft.projects.filter((p) => p.isFeatured && p.isVisible).length;
    const hasIdentity = Boolean(draft.profile.name && draft.profile.roleTitle && draft.profile.aboutHeadline);
    const hasResume = Boolean(draft.profile.resumeUrl);
    const hasSkills = draft.skills.filter((s) => s.isVisible).length >= 12;
    const hasSocials = draft.contact.otherLinks.length >= 2;
    const isSynced = (() => {
      try {
        return JSON.stringify({ ...draft, mode: "draft" }) === JSON.stringify({ ...published, mode: "draft" });
      } catch {
        return false;
      }
    })();

    const checks = [
      { id: "id", title: "Operative Identity", hint: "Name, Role & About live", done: hasIdentity, xp: 20 },
      { id: "resume", title: "PDF Vault", hint: "Direct Resume PDF ready", done: hasResume, xp: 15 },
      { id: "slots", title: "Featured Matrix", hint: `${featuredProjects}/4 projects featured`, done: featuredProjects >= 3, xp: 20 },
      { id: "stack", title: "Neural Stack", hint: `${draft.skills.length} skills calibrated`, done: hasSkills, xp: 20 },
      { id: "channels", title: "Signal Channels", hint: `${draft.contact.otherLinks.length} links armed`, done: hasSocials, xp: 15 },
      { id: "sync", title: "Live Broadcast", hint: "Draft matches Live site", done: isSynced, xp: 10 },
    ];
    const pct = checks.reduce((acc, c) => acc + (c.done ? c.xp : 0), 0);
    const rank =
      pct >= 95 ? "APEX ARCHITECT" : pct >= 75 ? "SYSTEMS ACE" : pct >= 50 ? "BUILDER LVL 2" : "INITIATE";
    return { readinessPercent: pct, rankTitle: rank, achievements: checks };
  }, [draft, published]);

  // Sync Studio theme preference on client
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sabari_studio_theme");
      if (saved === "light" || saved === "dark") setStudioTheme(saved);
    } catch {
      // ignore
    }
  }, []);

  const toggleStudioTheme = () => {
    setStudioTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("sabari_studio_theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const reportStatus = useCallback(
    (msg: string, xp = 10) => {
      setStatusMsg(msg);
      grantXp(xp, msg.slice(0, 26));
      setChangeLog((prev) => [
        {
          id: `${Date.now()}-${prev.length}`,
          text: msg,
          xp,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
        },
        ...prev.slice(0, 7),
      ]);
    },
    [grantXp]
  );

  // Social platform builder state (supports Add + Edit)
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [newPlatform, setNewPlatform] = useState("");
  const [newSocialLabel, setNewSocialLabel] = useState("");
  const [newSocialUrl, setNewSocialUrl] = useState("");
  const [newSocialLogo, setNewSocialLogo] = useState("");
  const [fetchingSocialLogo, setFetchingSocialLogo] = useState(false);

  // Experience milestone builder state (supports Add + Edit)
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [expRole, setExpRole] = useState("");
  const [expOrg, setExpOrg] = useState("");
  const [expLoc, setExpLoc] = useState("");
  const [expPeriod, setExpPeriod] = useState("");
  const [expDesc, setExpDesc] = useState("");

  // SEO & AI SEO pill composer inputs
  const [seoKwInput, setSeoKwInput] = useState("");
  const [aiTopicInput, setAiTopicInput] = useState("");

  // Live AI Signal Wire inspector inside Nav & AI Feed
  const [aiFeedPreviewItems, setAiFeedPreviewItems] = useState<
    Array<{ id: string; label: string; title: string; url: string; sourceName: string }>
  >([]);
  const [aiFeedSourcesSummary, setAiFeedSourcesSummary] = useState<
    Array<{ id: string; name: string; enabled: boolean; count: number; endpoint: string }>
  >([]);
  const [loadingAiFeed, setLoadingAiFeed] = useState(false);

  const refreshAiFeedPreview = useCallback(
    async (forceRefresh = false) => {
      setLoadingAiFeed(true);
      try {
        const mode = draft.metadata.aiPulseMode || "auto";
        const sources = draft.metadata.aiPulseSources || ["hn", "devto", "motivation", "tagline"];
        const data = await fetchLiveAiPulseWithFallback(mode, sources, forceRefresh);
        setAiFeedPreviewItems(data.items);
        setAiFeedSourcesSummary(data.sourcesSummary);
        if (forceRefresh) reportStatus("Refreshed AI Wire live sources", 10);
      } catch {
        setStatusMsg("AI feed preview offline");
      } finally {
        setLoadingAiFeed(false);
      }
    },
    [draft.metadata.aiPulseMode, draft.metadata.aiPulseSources, reportStatus]
  );

  const handleSaveSectionMetadata = async (label: string) => {
    setSavingState("saving");
    try {
      const res = await fetch("/api/cms/contact-nav", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metadataOnly: draft.metadata }),
      });
      if (res.ok) {
        if (autoPublish) await handlePublishLaunch(true);
        else {
          setSavingState("saved");
          reportStatus(`Saved ${label}`, 12);
        }
      } else {
        setSavingState("error");
      }
    } catch {
      setSavingState("error");
      setStatusMsg("Save paused — server unreachable");
    }
  };

  useEffect(() => {
    if (section === "navigation") {
      void refreshAiFeedPreview(false);
    }
  }, [section, refreshAiFeedPreview]);

  // Track latest draft in ref for fast non-blocking autosave
  const profileDirtyRef = useRef(false);
  const contactDirtyRef = useRef(false);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (savingState !== "saving") return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [savingState]);

  const refreshAll = useCallback(async () => {
    try {
      const res = await fetch("/api/cms/snapshot", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setDraft(data.draft);
      setPublished(data.published);
      setMedia(data.media);
      setVersions(data.versions);
    } catch {
      setStatusMsg("Snapshot refresh paused");
    }
  }, []);

  const handlePublishLaunch = useCallback(
    async (silent = false) => {
      setPublishing(true);
      try {
        const res = await fetch("/api/cms/snapshot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "publish_all", deployToVercel: !silent }),
        });
        if (res.ok) {
          const pubData = (await res.json().catch(() => ({}))) as {
            exportedSnapshot?: boolean;
            gitPushStatus?: string;
            gitError?: string;
            deployHookTriggered?: boolean;
          };
          broadcastLivePublish();
          setPublished(draft);
          setSavingState("saved");
          const suffix =
            pubData.gitPushStatus === "pushed"
              ? " · Pushed to GitHub -> Vercel deploy triggered"
              : pubData.gitPushStatus === "skipped"
                ? pubData.deployHookTriggered
                  ? " · Synced with GitHub + Vercel deploy hook triggered"
                  : " · Synced with GitHub (no new diff)"
                : pubData.gitPushStatus === "error"
                  ? ` · GitHub/Vercel push error (${pubData.gitError || "check network/auth"})`
                  : "";
          reportStatus(
            silent
              ? `Live site synced automatically${suffix}`
              : `Launched live — open portfolio tabs updated automatically${suffix}`,
            silent ? 10 : 25
          );
        } else {
          reportStatus("Publish failed", 0);
        }
      } catch {
        setSavingState("error");
        setStatusMsg("Server unreachable during publish");
      } finally {
        setPublishing(false);
      }
    },
    [draft, reportStatus]
  );

  // Fast background sync after Projects / Skills child editor updates
  const handleChildRefresh = useCallback(async () => {
    try {
      if (autoPublish) {
        const pub = await fetch("/api/cms/snapshot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "publish_all" }),
        });
        await refreshAll();
        if (pub.ok) {
          broadcastLivePublish();
          reportStatus("Updated & pushed live automatically", 15);
        }
      } else {
        await refreshAll();
      }
    } catch {
      setSavingState("error");
      setStatusMsg("Live sync paused — server reconnecting");
    }
  }, [autoPublish, refreshAll, reportStatus]);

  // Fast debounced save (650ms) for Identity & About changes
  useEffect(() => {
    if (!profileDirtyRef.current) return;
    setSavingState("saving");
    const timer = setTimeout(async () => {
      profileDirtyRef.current = false;
      try {
        const res = await fetch("/api/cms/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft.profile),
        });
        if (res.ok) {
          if (autoPublish) {
            await handlePublishLaunch(true);
          } else {
            setSavingState("saved");
            setStatusMsg("Saved profile draft");
          }
        } else {
          setSavingState("error");
          setStatusMsg("Profile validation failed");
        }
      } catch {
        setSavingState("error");
        setStatusMsg("Autosave paused — server reconnecting");
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [draft.profile, autoPublish, handlePublishLaunch]);

  // Fast debounced save (650ms) for Contact settings changes
  useEffect(() => {
    if (!contactDirtyRef.current) return;
    setSavingState("saving");
    const timer = setTimeout(async () => {
      contactDirtyRef.current = false;
      try {
        const res = await fetch("/api/cms/contact-nav", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contact: draft.contact }),
        });
        if (res.ok) {
          if (autoPublish) {
            await handlePublishLaunch(true);
          } else {
            setSavingState("saved");
            setStatusMsg("Saved contact draft");
          }
        } else {
          setSavingState("error");
          setStatusMsg("Contact validation failed");
        }
      } catch {
        setSavingState("error");
        setStatusMsg("Autosave paused — server reconnecting");
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [draft.contact, autoPublish, handlePublishLaunch]);

  const updateProfile = (patch: Partial<PortfolioSnapshot["profile"]>) => {
    profileDirtyRef.current = true;
    setDraft((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const updateContact = (patch: Partial<PortfolioSnapshot["contact"]>) => {
    contactDirtyRef.current = true;
    setDraft((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }));
  };

  const handleSaveProfileNow = async (e: React.FormEvent) => {
    e.preventDefault();
    profileDirtyRef.current = false;
    setSavingState("saving");
    try {
      const res = await fetch("/api/cms/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft.profile),
      });
      if (res.ok) {
        if (autoPublish) await handlePublishLaunch(true);
        else {
          setSavingState("saved");
          setStatusMsg("Saved Identity & About to draft");
        }
      } else {
        setSavingState("error");
        setStatusMsg("Validation error saving profile");
      }
    } catch {
      setSavingState("error");
      setStatusMsg("Save failed — server unreachable");
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSavingState("saving");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "resume");
    fd.append("altText", `${draft.profile.name} Resume PDF`);
    const res = await fetch("/api/cms/media", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.asset) {
      const nextProfile = { ...draft.profile, resumeUrl: data.asset.storagePath };
      setDraft((prev) => ({ ...prev, profile: nextProfile }));
      setMedia((prev) => [data.asset, ...prev]);
      await fetch("/api/cms/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProfile),
      });
      if (autoPublish) await handlePublishLaunch(true);
      else {
        setSavingState("saved");
        setStatusMsg("Uploaded PDF Resume & attached");
      }
    } else {
      setSavingState("error");
      setStatusMsg(data.error || "Resume upload failed");
    }
  };

  const handleLookupSocialLogo = async () => {
    if (!newPlatform.trim()) return;
    setFetchingSocialLogo(true);
    try {
      const res = await fetch("/api/cms/skills/logo-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newPlatform.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewSocialLogo(data.logoUrl || "");
        setStatusMsg(
          data.logoUrl
            ? `Fetched brand icon for ${newPlatform}`
            : `No icon found for "${newPlatform}"; initial badge used`
        );
      }
    } finally {
      setFetchingSocialLogo(false);
    }
  };

  const handleAddSocialLink = async () => {
    if (!newPlatform.trim() || !newSocialUrl.trim()) return;
    setSavingState("saving");
    let logo = newSocialLogo;
    if (!logo) {
      const res = await fetch("/api/cms/skills/logo-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newPlatform.trim() }),
      });
      if (res.ok) {
        const d = await res.json();
        logo = d.logoUrl || "";
      }
    }
    const item: SocialLinkItem = {
      id: editingSocialId || `soc-${Date.now()}`,
      platform: newPlatform.trim(),
      label: newSocialLabel.trim() || newPlatform.trim(),
      url: newSocialUrl.trim(),
      logoUrl: logo,
    };
    const updatedContact = {
      ...draft.contact,
      otherLinks: editingSocialId
        ? draft.contact.otherLinks.map((l) => (l.id === editingSocialId ? item : l))
        : [...draft.contact.otherLinks, item],
    };
    setDraft((prev) => ({ ...prev, contact: updatedContact }));
    setEditingSocialId(null);
    setNewPlatform("");
    setNewSocialLabel("");
    setNewSocialUrl("");
    setNewSocialLogo("");

    await fetch("/api/cms/contact-nav", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contact: updatedContact }),
    });
    if (autoPublish) await handlePublishLaunch(true);
    else {
      setSavingState("saved");
      reportStatus(`${editingSocialId ? "Updated" : "Added"} ${item.platform}`, 10);
    }
  };

  const handleEditSocialLink = (lnk: SocialLinkItem) => {
    setEditingSocialId(lnk.id);
    setNewPlatform(lnk.platform);
    setNewSocialLabel(lnk.label);
    setNewSocialUrl(lnk.url);
    setNewSocialLogo(lnk.logoUrl);
  };

  const handleRemoveSocialLink = async (id: string) => {
    const updatedContact = {
      ...draft.contact,
      otherLinks: draft.contact.otherLinks.filter((l) => l.id !== id),
    };
    setDraft((prev) => ({ ...prev, contact: updatedContact }));
    if (editingSocialId === id) {
      setEditingSocialId(null);
      setNewPlatform("");
      setNewSocialLabel("");
      setNewSocialUrl("");
      setNewSocialLogo("");
    }
    await fetch("/api/cms/contact-nav", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contact: updatedContact }),
    });
    if (autoPublish) await handlePublishLaunch(true);
    else setStatusMsg("Removed social platform");
  };

  const handleSaveNavAndMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingState("saving");
    try {
      const res = await fetch("/api/cms/contact-nav", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          navigation: draft.navigation,
          metadata: draft.metadata,
        }),
      });
      if (res.ok) {
        if (autoPublish) await handlePublishLaunch(true);
        else {
          setSavingState("saved");
          reportStatus("Saved Navigation, SEO & AI Feed", 15);
        }
      } else {
        setSavingState("error");
      }
    } catch {
      setSavingState("error");
      setStatusMsg("Save failed — server unreachable");
    }
  };

  const handleSaveExperience = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!expRole.trim() || !expOrg.trim() || !expPeriod.trim()) return;
    const res = await fetch("/api/cms/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "experience",
        item: {
          id: editingExpId || undefined,
          role: expRole.trim(),
          organization: expOrg.trim(),
          location: expLoc.trim(),
          period: expPeriod.trim(),
          description: expDesc.trim(),
          highlights: [],
          displayOrder: editingExpId
            ? draft.experiences.find((ex) => ex.id === editingExpId)?.displayOrder || 1
            : draft.experiences.length + 1,
          isVisible: true,
        },
      }),
    });
    if (res.ok) {
      const wasEdit = Boolean(editingExpId);
      setEditingExpId(null);
      setExpRole("");
      setExpOrg("");
      setExpLoc("");
      setExpPeriod("");
      setExpDesc("");
      reportStatus(wasEdit ? "Updated experience milestone" : "Added experience milestone", 15);
      await handleChildRefresh();
    }
  };

  const handleDeleteSubItem = async (kind: string, id: string) => {
    const res = await fetch(
      `/api/cms/profile?kind=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      await handleChildRefresh();
    }
  };

  const handleRestoreVersion = async (versionId: string) => {
    const res = await fetch("/api/cms/snapshot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore_version", versionId }),
    });
    if (res.ok) {
      setStatusMsg("Restored version snapshot to draft");
      await refreshAll();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/studio/login");
    router.refresh();
  };

  const navRail: Array<{ id: StudioSection; label: string; count?: number }> = [
    { id: "overview", label: "Dashboard" },
    { id: "identity", label: "Identity & About" },
    { id: "work", label: "Projects", count: draft.projects.length },
    { id: "skills", label: "Skills", count: draft.skills.length },
    { id: "experience", label: "Background", count: draft.experiences.length },
    { id: "contact", label: "Contact & Links", count: draft.contact.otherLinks.length },
    { id: "media", label: "Media Library", count: media.length },
    { id: "navigation", label: "Nav & AI Feed" },
    { id: "versions", label: "History", count: versions.length },
  ];

  const activePreviewSection =
    section === "work"
      ? "projects"
      : section === "skills"
        ? "skills"
        : section === "experience"
          ? "about"
          : section === "contact"
            ? "contact"
            : "home";

  const inputClass =
    "min-h-[40px] w-full rounded-lg border border-[#252834] bg-[#090A0E] px-3 text-sm text-[#F4F1EA] placeholder:text-[#5E6270] focus:border-[#D1232B] focus:outline-none";

  return (
    <div
      id="studio-os-root"
      data-studio-theme={studioTheme}
      className="studio-os flex min-h-dvh flex-col"
    >
      {/* Futuristic Studio Command Chrome */}
      <header className="studio-os-panel sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-2.5 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D1232B]/55 bg-[#D1232B]/15 font-cyber text-xs font-extrabold text-[#FF6B70]">
            OS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-cyber text-sm font-extrabold tracking-wide text-[#F4F1EA]">
                Portfolio Studio
              </span>
              <span className="rounded-full border border-[#38B87C]/40 bg-[#38B87C]/12 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#38B87C]">
                {studioTheme === "dark" ? "CYBER DARK" : "AERO LIGHT"}
              </span>
            </div>
            <p className="font-mono-tech text-[10px] text-[#7A7E8C]">{adminEmail}</p>
          </div>
        </div>

        {/* Center Status Telemetry + Gamified XP Gauge + Theme Switch */}
        <div className="relative flex flex-wrap items-center gap-2">
          {xpToast && (
            <div
              key={xpToast.id}
              className="studio-xp-toast pointer-events-none fixed bottom-5 right-5 z-50 rounded-full border border-[#38B87C]/60 bg-[#0B0C10]/95 px-4 py-2 font-mono-tech text-xs font-bold text-[#38B87C] shadow-[0_12px_30px_rgba(56,184,124,0.3)]"
            >
              {xpToast.label}
            </div>
          )}

          {/* Gamified Creator Rank & Readiness Pill */}
          <div className="hidden items-center gap-2.5 rounded-full border border-[#222530] bg-[#111319] px-3 py-1.5 sm:inline-flex">
            <span className="font-mono-tech text-[10px] font-bold text-[#FF8A8E]">
              {rankTitle}
            </span>
            <div className="studio-xp-track h-1.5 w-16 rounded-full">
              <div
                className="studio-xp-fill h-full rounded-full"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>
            <span className="font-mono-tech text-[10px] text-[#38B87C]">
              {readinessPercent}% · {sessionXp} XP
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#222530] bg-[#111319] px-3 py-1.5 font-mono-tech text-[11px]">
            <span
              className={`h-2 w-2 rounded-full ${
                savingState === "saving"
                  ? "animate-pulse bg-[#E09F3E]"
                  : savingState === "error"
                    ? "bg-[#D1232B]"
                    : "studio-live-beacon bg-[#38B87C]"
              }`}
              aria-hidden="true"
            />
            <span className="max-w-[180px] truncate text-[#C2BFB8]">
              {savingState === "saving" ? "Syncing..." : statusMsg}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleStudioTheme}
            aria-label="Toggle Studio Dark or Light theme"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#222530] bg-[#111319] px-3 font-mono-tech text-[11px] font-medium text-[#C2BFB8] transition-colors hover:border-[#D1232B] hover:text-[#F4F1EA]"
          >
            <span>{studioTheme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>

          <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 rounded-full border border-[#222530] bg-[#111319] px-3 text-xs text-[#C2BFB8]">
            <input
              type="checkbox"
              checked={autoPublish}
              onChange={(e) => setAutoPublish(e.target.checked)}
              className="accent-[#D1232B]"
            />
            <span>Instant Live</span>
          </label>
        </div>

        {/* Right Actions: View Mode + Launch Live + Sign Out */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#222530] bg-[#111319] p-0.5">
            {(
              [
                { id: "editor", label: "Editor" },
                { id: "split", label: "Split" },
                { id: "preview", label: "Preview" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLayoutMode(m.id)}
                className={`min-h-[32px] rounded-lg px-2.5 text-xs font-medium transition-colors ${
                  layoutMode === m.id
                    ? "bg-[#D1232B] text-white"
                    : "text-[#7A7E8C] hover:text-[#F4F1EA]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handlePublishLaunch(false)}
            disabled={publishing}
            className="min-h-[36px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-4 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(209,35,43,0.3)] transition-all hover:translate-y-[-1px] hover:from-[#E52B34] hover:to-[#B81D24] disabled:opacity-60"
          >
            {publishing ? "Publishing..." : "Launch & Publish Live"}
          </button>

          <Link
            href="/studio/preview"
            target="_blank"
            className="inline-flex min-h-[36px] items-center rounded-xl border border-[#262936] bg-[#111319] px-3 text-xs text-[#A6A39B] hover:text-[#F4F1EA]"
          >
            Full Preview
          </Link>

          <a
            href={draft.metadata.canonicalUrl || "https://sabarivasan-portfolio.vercel.app"}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-[36px] items-center rounded-xl border border-[#262936] bg-[#111319] px-3 text-xs text-[#A6A39B] hover:text-[#F4F1EA]"
          >
            Live Site
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[36px] rounded-xl border border-[#262936] bg-[#111319] px-3 text-xs text-[#FF6B70] hover:border-[#D1232B]"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Futuristic Workspace Shell */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Adaptive Left / Top Module Navigation */}
        <aside className="studio-os-panel shrink-0 border-b p-2.5 lg:w-[194px] lg:border-b-0 lg:border-r">
          <nav
            aria-label="Studio navigation"
            className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 lg:sticky lg:top-20 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {navRail.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    if (layoutMode === "preview") setLayoutMode("split");
                  }}
                  className={`flex min-h-[38px] shrink-0 items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition-all ${
                    active
                      ? "studio-nav-active text-[#FF8A8E]"
                      : "border-transparent text-[#9B9EA8] hover:border-[#262936] hover:text-[#F4F1EA]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <StudioModuleIcon id={item.id} />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === "number" && (
                    <span className="rounded-md bg-[#161821] px-1.5 py-0.5 font-mono-tech text-[10px] text-[#7A7E8C]">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Equal 50/50 Left-Right Split Workspace */}
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-12 lg:p-5">
          {layoutMode !== "preview" && (
            <div
              key={section}
              data-testid="studio-editor-region"
              className={`studio-panel-enter min-w-0 ${
                layoutMode === "split" ? "lg:col-span-6" : "lg:col-span-12"
              }`}
            >
              {section === "overview" && (
                <div className="flex flex-col gap-5">
                  {/* Gamified Mission Telemetry + Completion Ring */}
                  <div className="studio-cyber-card rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF6B70]">
                            01 · Mission Telemetry
                          </span>
                          <span className="rounded-full border border-[#38B87C]/40 bg-[#38B87C]/12 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#38B87C]">
                            {rankTitle}
                          </span>
                        </div>
                        <h1 className="font-cyber mt-1.5 text-xl font-extrabold tracking-wide text-[#F4F1EA] sm:text-2xl">
                          Portfolio Control Center
                        </h1>
                        <p className="mt-1 text-xs leading-relaxed text-[#8A8D98]">
                          Equal 50/50 live command split active. Every edit on the left streams instantly into the simulator on the right.
                        </p>
                      </div>

                      {/* SVG Completion Gauge */}
                      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                        <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden="true">
                          <circle
                            cx="40"
                            cy="40"
                            r="33"
                            fill="none"
                            stroke="var(--st-border)"
                            strokeWidth="6"
                          />
                          <circle
                            cx="40"
                            cy="40"
                            r="33"
                            fill="none"
                            stroke="#D1232B"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={207.3}
                            strokeDashoffset={207.3 - (207.3 * readinessPercent) / 100}
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="font-cyber text-base font-extrabold text-[#F4F1EA]">
                            {readinessPercent}%
                          </span>
                          <span className="font-mono-tech text-[8px] uppercase text-[#8A8D98]">
                            Ready
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <button
                        type="button"
                        onClick={() => setSection("work")}
                        className="group rounded-xl border border-[#222530] bg-[#090A0E] p-3 text-left transition-all hover:border-[#D1232B]"
                      >
                        <p className="font-mono-tech text-[9px] text-[#7A7E8C] group-hover:text-[#FF8A8E]">
                          PROJECTS -&gt;
                        </p>
                        <p className="mt-1 font-cyber text-lg font-bold text-[#F4F1EA]">
                          {draft.projects.length}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSection("work")}
                        className="group rounded-xl border border-[#222530] bg-[#090A0E] p-3 text-left transition-all hover:border-[#38B87C]"
                      >
                        <p className="font-mono-tech text-[9px] text-[#7A7E8C] group-hover:text-[#38B87C]">
                          MAIN SLOTS -&gt;
                        </p>
                        <p className="mt-1 font-cyber text-lg font-bold text-[#38B87C]">
                          {draft.projects.filter((p) => p.isFeatured).length} / 4
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSection("skills")}
                        className="group rounded-xl border border-[#222530] bg-[#090A0E] p-3 text-left transition-all hover:border-[#D1232B]"
                      >
                        <p className="font-mono-tech text-[9px] text-[#7A7E8C] group-hover:text-[#FF8A8E]">
                          SKILLS -&gt;
                        </p>
                        <p className="mt-1 font-cyber text-lg font-bold text-[#F4F1EA]">
                          {draft.skills.length}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSection("navigation")}
                        className="group rounded-xl border border-[#222530] bg-[#090A0E] p-3 text-left transition-all hover:border-[#D1232B]"
                      >
                        <p className="font-mono-tech text-[9px] text-[#7A7E8C] group-hover:text-[#FF8A8E]">
                          AI FEED -&gt;
                        </p>
                        <p className="mt-1 truncate font-mono-tech text-xs font-bold uppercase text-[#FF6B70]">
                          {draft.metadata.aiPulseMode} · {draft.metadata.aiPulseIntervalSec}s
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Unlocked Creator Achievements Vault */}
                  <div className="studio-cyber-card rounded-2xl p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h2 className="font-mono-tech text-xs uppercase tracking-wider text-[#FF6B70]">
                        Studio Milestones &amp; Badges
                      </h2>
                      <span className="font-mono-tech text-[10px] text-[#38B87C]">
                        {achievements.filter((a) => a.done).length} / {achievements.length} Unlocked
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {achievements.map((a) => (
                        <div
                          key={a.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                            a.done
                              ? "studio-badge-unlocked"
                              : "border-dashed border-[#262830] bg-[#090A0E]/60 opacity-65"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#F4F1EA]">
                              {a.title}
                            </p>
                            <p className="truncate text-[11px] text-[#8A8D98]">{a.hint}</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#141519] px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#38B87C]">
                            +{a.xp}XP
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Real-Time XP Change Activity Log */}
                  <div className="studio-cyber-card rounded-2xl p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-mono-tech text-xs uppercase tracking-wider text-[#FF6B70]">
                        Session Activity Stream
                      </h2>
                      <span className="font-mono-tech text-[10px] text-[#7A7E8C]">
                        {sessionXp} Total XP
                      </span>
                    </div>
                    {changeLog.length === 0 ? (
                      <p className="mt-2.5 text-xs text-[#8A8D98]">
                        Edit any module, fetch a brand icon, upload media, or Launch Live to earn session XP.
                      </p>
                    ) : (
                      <ul className="mt-3 flex flex-col gap-2">
                        {changeLog.map((entry) => (
                          <li
                            key={entry.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[#222530] bg-[#090A0E] px-3 py-2 text-xs"
                          >
                            <span className="truncate text-[#F4F1EA]">{entry.text}</span>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="rounded bg-[#38B87C]/12 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
                                +{entry.xp} XP
                              </span>
                              <span className="font-mono-tech text-[10px] text-[#7A7E8C]">
                                {entry.time}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {section === "identity" && (
                <form
                  onSubmit={handleSaveProfileNow}
                  className="flex flex-col gap-4"
                >
                  {/* Card 01 // Operative Persona Banner */}
                  <div className="studio-cyber-card rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222530] pb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#D1232B]/50 bg-[#0B0B0D]">
                          <img
                            src={draft.profile.heroPhotoPath || "/photos/hero-portrait.webp"}
                            alt="Hero avatar"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <div>
                          <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                            02 · Operative Dossier
                          </p>
                          <h2 className="font-cyber text-base font-bold text-[#F4F1EA]">
                            {draft.profile.name}
                          </h2>
                          <p className="font-mono-tech text-[11px] text-[#38B87C]">
                            {draft.profile.roleTitle || "Applied AI engineer"}
                          </p>
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="min-h-[36px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-4 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(209,35,43,0.3)] hover:from-[#E52B34]"
                      >
                        Save Now
                      </button>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Display Name</label>
                        <input
                          value={draft.profile.name}
                          onChange={(e) => updateProfile({ name: e.target.value })}
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Role Title</label>
                        <input
                          value={draft.profile.roleTitle}
                          onChange={(e) => updateProfile({ roleTitle: e.target.value })}
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card 02 // About Monograph Narrative */}
                  <div className="studio-cyber-card flex flex-col gap-3 rounded-2xl p-5">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                      Monograph Narrative &amp; Mindset
                    </p>
                    <div>
                      <label className="block text-[11px] text-[#9B9EA8]">About Headline</label>
                      <input
                        value={draft.profile.aboutHeadline}
                        onChange={(e) => updateProfile({ aboutHeadline: e.target.value })}
                        className={`mt-1 ${inputClass}`}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#9B9EA8]">
                        About Paragraphs (separate with blank line)
                      </label>
                      <textarea
                        rows={4}
                        value={draft.profile.aboutParagraphs.join("\n\n")}
                        onChange={(e) =>
                          updateProfile({
                            aboutParagraphs: e.target.value
                              .split(/\n{2,}/)
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#252834] bg-[#090A0E] p-3 text-sm text-[#F4F1EA] focus:border-[#D1232B] focus:outline-none"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Engineering Mindset</label>
                        <textarea
                          rows={3}
                          value={draft.profile.philosophy}
                          onChange={(e) => updateProfile({ philosophy: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-[#252834] bg-[#090A0E] p-2.5 text-xs text-[#F4F1EA] focus:border-[#D1232B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Looking to Build Next</label>
                        <textarea
                          rows={3}
                          value={draft.profile.goals}
                          onChange={(e) => updateProfile({ goals: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-[#252834] bg-[#090A0E] p-2.5 text-xs text-[#F4F1EA] focus:border-[#D1232B] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Interactive Focus Pill Composer */}
                    <div className="border-t border-[#222530] pt-3">
                      <label className="block text-[11px] text-[#9B9EA8]">
                        Focus Domains (Interactive Tags)
                      </label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {draft.profile.interests.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#2D303B] bg-[#0B0B0D] px-2.5 py-1 font-mono-tech text-[11px] text-[#F4F1EA]"
                          >
                            <span>{tag}</span>
                            <button
                              type="button"
                              aria-label={`Remove ${tag}`}
                              onClick={() =>
                                updateProfile({
                                  interests: draft.profile.interests.filter((t) => t !== tag),
                                })
                              }
                              className="text-[#FF6B70] hover:text-white"
                            >
                              x
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <input
                          value={focusTagInput}
                          onChange={(e) => setFocusTagInput(e.target.value)}
                          placeholder="Add focus domain (e.g. Multimodal Agents)..."
                          className={`flex-1 ${inputClass}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = focusTagInput.trim();
                            if (!next || draft.profile.interests.includes(next)) return;
                            updateProfile({ interests: [...draft.profile.interests, next] });
                            setFocusTagInput("");
                            grantXp(10, "Added Focus Tag");
                          }}
                          className="min-h-[40px] rounded-lg border border-[#D1232B]/60 bg-[#D1232B]/15 px-3 text-xs font-semibold text-[#FF8A8E]"
                        >
                          + Tag
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 03 // Holographic Resume PDF Vault */}
                  <div className="studio-cyber-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 sm:p-5">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FF6B70]">
                        Holographic Resume PDF Vault
                      </p>
                      <p className="mt-1 truncate font-mono-tech text-xs text-[#C2BFB8]">
                        {draft.profile.resumeUrl || "Using interactive Resume Summary modal"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex min-h-[36px] cursor-pointer items-center rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-4 text-xs font-semibold text-white">
                        Upload PDF Resume
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handleResumeUpload}
                          className="sr-only"
                        />
                      </label>
                      {draft.profile.resumeUrl && (
                        <button
                          type="button"
                          onClick={() => updateProfile({ resumeUrl: "" })}
                          className="min-h-[36px] rounded-xl border border-[#252834] px-3 text-xs text-[#9B9EA8]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              )}

              {section === "experience" && (
                <div className="flex flex-col gap-5">
                  {/* Chrono Career Timeline Rail */}
                  <div className="studio-cyber-card rounded-2xl p-5">
                    <div className="mb-4">
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                        05 · Career Milestone Graph
                      </p>
                      <h2 className="font-cyber mt-0.5 text-lg font-bold text-[#F4F1EA]">
                        Background &amp; Experience Timeline
                      </h2>
                    </div>

                    <div className="relative ml-2 border-l-2 border-[#D1232B]/40 pl-5">
                      {draft.experiences.map((exp, idx) => (
                        <div key={exp.id} className="relative mb-4 last:mb-0">
                          <span
                            aria-hidden="true"
                            className="absolute -left-[27px] top-2.5 h-3 w-3 rounded-full border-2 border-[#D1232B] bg-[#0B0B0D]"
                          />
                          <div className="rounded-xl border border-[#262830] bg-[#090A0E] p-3.5 transition-colors hover:border-[#D1232B]/55">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="rounded-full border border-[#38B87C]/35 bg-[#38B87C]/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
                                0{idx + 1} · {exp.period}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingExpId(exp.id);
                                    setExpRole(exp.role);
                                    setExpOrg(exp.organization);
                                    setExpLoc(exp.location);
                                    setExpPeriod(exp.period);
                                    setExpDesc(exp.description);
                                  }}
                                  className="rounded-lg border border-[#2D303B] px-2.5 py-0.5 text-[11px] text-[#F4F1EA] hover:border-[#38B87C]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSubItem("experience", exp.id)}
                                  className="rounded-lg border border-[#D1232B]/40 px-2 py-0.5 text-[11px] text-[#FF6B70] hover:bg-[#D1232B] hover:text-white"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                            <p className="mt-2 text-sm font-bold text-[#F4F1EA]">
                              {exp.role} · {exp.organization}
                            </p>
                            {exp.location && (
                              <p className="mt-0.5 font-mono-tech text-[11px] text-[#7A7E8C]">
                                {exp.location}
                              </p>
                            )}
                            {exp.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-[#A6A39B]">
                                {exp.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Milestone Composer (Add + Edit) */}
                  <form
                    onSubmit={handleSaveExperience}
                    className="studio-cyber-card grid gap-3 rounded-2xl p-5 sm:grid-cols-2"
                  >
                    <div className="flex items-center justify-between sm:col-span-2">
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                        {editingExpId ? `Editing: ${expRole}` : "+ Add Timeline Milestone"}
                      </p>
                      {editingExpId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingExpId(null);
                            setExpRole("");
                            setExpOrg("");
                            setExpLoc("");
                            setExpPeriod("");
                            setExpDesc("");
                          }}
                          className="text-[11px] text-[#FF6B70] hover:underline"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <input
                      name="role"
                      required
                      value={expRole}
                      onChange={(e) => setExpRole(e.target.value)}
                      placeholder="Role (e.g. AI Engineering Intern)"
                      className={inputClass}
                    />
                    <input
                      name="organization"
                      required
                      value={expOrg}
                      onChange={(e) => setExpOrg(e.target.value)}
                      placeholder="Organization"
                      className={inputClass}
                    />
                    <input
                      name="location"
                      value={expLoc}
                      onChange={(e) => setExpLoc(e.target.value)}
                      placeholder="Location"
                      className={inputClass}
                    />
                    <input
                      name="period"
                      required
                      value={expPeriod}
                      onChange={(e) => setExpPeriod(e.target.value)}
                      placeholder="Period (e.g. Jan - Feb 2026)"
                      className={inputClass}
                    />
                    <textarea
                      name="description"
                      rows={2}
                      value={expDesc}
                      onChange={(e) => setExpDesc(e.target.value)}
                      placeholder="Role impact & contributions"
                      className="rounded-lg border border-[#252834] bg-[#090A0E] p-3 text-xs text-[#F4F1EA] sm:col-span-2"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-5 text-xs font-semibold text-white sm:col-span-2"
                    >
                      {editingExpId ? "Update Timeline Milestone" : "+ Commit Milestone to Timeline"}
                    </button>
                  </form>
                </div>
              )}

              {section === "skills" && (
                <div className="flex flex-col gap-5">
                  <div className="studio-cyber-card flex flex-col gap-3 rounded-2xl p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                          Skills Section Heading (Editable)
                        </p>
                        <p className="text-xs text-[#8A8D98]">
                          Rename the left dock kicker &amp; main title rendered on the portfolio.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSaveSectionMetadata("Skills heading")}
                        className="min-h-[34px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-3.5 text-xs font-semibold text-white"
                      >
                        Save Heading
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Kicker Label</label>
                        <input
                          value={draft.metadata.skillsKicker || "Skills & Stack"}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, skillsKicker: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Section Heading</label>
                        <input
                          value={draft.metadata.skillsHeading || "Technical Domains"}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, skillsHeading: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                    </div>
                  </div>

                  <SkillsManager
                    skills={draft.skills}
                    onRefresh={handleChildRefresh}
                    onStatus={reportStatus}
                  />
                </div>
              )}

              {section === "work" && (
                <div className="flex flex-col gap-5">
                  <div className="studio-cyber-card flex flex-col gap-3 rounded-2xl p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                          Projects Section Content (Editable)
                        </p>
                        <p className="text-xs text-[#8A8D98]">
                          Customize the Projects showcase kicker, heading, and editorial summary.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSaveSectionMetadata("Projects header")}
                        className="min-h-[34px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-3.5 text-xs font-semibold text-white"
                      >
                        Save Header
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Kicker Label</label>
                        <input
                          value={draft.metadata.projectsKicker || "01 / Selected Work"}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, projectsKicker: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Projects Heading</label>
                        <input
                          value={draft.metadata.projectsHeading || "Engineered Systems"}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, projectsHeading: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9B9EA8]">Showcase Summary Copy</label>
                      <textarea
                        rows={2}
                        value={draft.metadata.projectsSummary || ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            metadata: { ...draft.metadata, projectsSummary: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#252834] bg-[#090A0E] p-2.5 text-xs text-[#F4F1EA]"
                      />
                    </div>
                  </div>

                  <ProjectsManager
                    projects={draft.projects}
                    media={media}
                    onRefresh={handleChildRefresh}
                    onSelectPreviewProject={() => {}}
                    onStatus={reportStatus}
                  />
                </div>
              )}

              {section === "contact" && (
                <div className="flex flex-col gap-5">
                  <div className="studio-cyber-card flex flex-col gap-3 rounded-2xl p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                          06 · Direct Signal Beacon
                        </p>
                        <h2 className="font-cyber text-base font-bold text-[#F4F1EA]">
                          Contact Headline &amp; Email Router
                        </h2>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38B87C]/40 bg-[#38B87C]/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#38B87C]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38B87C]" />
                        Online
                      </span>
                    </div>
                    <input
                      value={draft.contact.headline}
                      onChange={(e) => updateContact({ headline: e.target.value })}
                      placeholder="Headline"
                      className={inputClass}
                    />
                    <input
                      value={draft.contact.subheadline}
                      onChange={(e) => updateContact({ subheadline: e.target.value })}
                      placeholder="Subheadline"
                      className={inputClass}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="email"
                        value={draft.contact.email}
                        onChange={(e) => updateContact({ email: e.target.value })}
                        placeholder="Email"
                        className={inputClass}
                      />
                      <input
                        value={draft.contact.locationLabel}
                        onChange={(e) => updateContact({ locationLabel: e.target.value })}
                        placeholder="Location"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="studio-cyber-card flex flex-col gap-4 rounded-2xl p-5">
                    <div>
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                        Social Matrix (Auto SVG Brand Fetch)
                      </p>
                      <h3 className="font-cyber text-base font-bold text-[#F4F1EA]">
                        Active Channels ({draft.contact.otherLinks.length})
                      </h3>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {draft.contact.otherLinks.map((lnk) => (
                        <div
                          key={lnk.id}
                          className="flex items-center justify-between gap-2.5 rounded-xl border border-[#222530] bg-[#090A0E] p-3"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <TechLogoBadge name={lnk.platform} logoUrl={lnk.logoUrl} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#F4F1EA]">
                                {lnk.platform}
                              </p>
                              <p className="truncate font-mono-tech text-[10px] text-[#7A7E8C]">
                                {lnk.label}
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditSocialLink(lnk)}
                              className="rounded-lg border border-[#2D303B] px-2 py-1 text-[10px] text-[#F4F1EA] hover:border-[#38B87C]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveSocialLink(lnk.id)}
                              className="rounded-lg border border-[#D1232B]/40 px-2 py-1 text-[10px] text-[#FF6B70] hover:bg-[#D1232B] hover:text-white"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 1-Click Brand Presets */}
                    <div className="border-t border-[#222530] pt-3">
                      <p className="mb-2 font-mono-tech text-[10px] uppercase text-[#8A8D98]">
                        Quick Brand Presets
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {["Reddit", "X", "Medium", "YouTube", "Kaggle", "Hugging Face"].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setNewPlatform(preset);
                              setFetchingSocialLogo(true);
                              fetch("/api/cms/skills/logo-lookup", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ name: preset }),
                              })
                                .then((r) => (r.ok ? r.json() : null))
                                .then((d) => {
                                  if (d?.logoUrl) setNewSocialLogo(d.logoUrl);
                                })
                                .finally(() => setFetchingSocialLogo(false));
                            }}
                            className="rounded-full border border-[#2D303B] bg-[#0B0B0D] px-2.5 py-1 font-mono-tech text-[10px] text-[#C2BFB8] transition-colors hover:border-[#D1232B] hover:text-[#FF8A8E]"
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="flex gap-1.5">
                        <input
                          value={newPlatform}
                          onChange={(e) => setNewPlatform(e.target.value)}
                          placeholder="Platform (e.g. Reddit)"
                          className={`flex-1 ${inputClass}`}
                        />
                        <button
                          type="button"
                          onClick={handleLookupSocialLogo}
                          disabled={fetchingSocialLogo || !newPlatform.trim()}
                          className="min-h-[40px] shrink-0 rounded-lg border border-[#252834] px-3 text-xs text-[#FF6B70]"
                        >
                          {fetchingSocialLogo ? "..." : "Fetch"}
                        </button>
                      </div>
                      <input
                        value={newSocialLabel}
                        onChange={(e) => setNewSocialLabel(e.target.value)}
                        placeholder="Handle / Label"
                        className={inputClass}
                      />
                      <input
                        type="url"
                        value={newSocialUrl}
                        onChange={(e) => setNewSocialUrl(e.target.value)}
                        placeholder="https://..."
                        className={`${inputClass} sm:col-span-2`}
                      />
                      <div className="flex items-center justify-between sm:col-span-2">
                        <div className="flex items-center gap-2 text-xs text-[#8A8D98]">
                          <TechLogoBadge
                            name={newPlatform || "Link"}
                            logoUrl={newSocialLogo}
                            size="sm"
                          />
                          <span>Auto icon preview</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {editingSocialId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSocialId(null);
                                setNewPlatform("");
                                setNewSocialLabel("");
                                setNewSocialUrl("");
                                setNewSocialLogo("");
                              }}
                              className="min-h-[38px] rounded-xl border border-[#2D303B] px-3 text-xs text-[#FF6B70]"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleAddSocialLink}
                            className="min-h-[38px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-4 text-xs font-semibold text-white"
                          >
                            {editingSocialId ? "Update Channel" : "+ Add Channel"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {section === "media" && (
                <MediaLibraryManager
                  media={media}
                  onRefresh={refreshAll}
                  onStatus={reportStatus}
                />
              )}

              {section === "navigation" && (
                <form
                  onSubmit={handleSaveNavAndMeta}
                  className="flex flex-col gap-5"
                >
                  {/* Card 01 // Navbar Route Sequence */}
                  <div className="studio-cyber-card flex flex-col gap-3 rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                          08 · HUD Navigation &amp; AI Wire
                        </p>
                        <h2 className="font-cyber text-base font-bold text-[#F4F1EA]">
                          Header Links &amp; Visibility
                        </h2>
                      </div>
                      <button
                        type="submit"
                        className="min-h-[36px] rounded-xl bg-gradient-to-r from-[#D1232B] to-[#A6171E] px-4 text-xs font-semibold text-white"
                      >
                        Save Settings
                      </button>
                    </div>

                    <div className="flex flex-col gap-2">
                      {draft.navigation.map((n, idx) => (
                        <div
                          key={n.id}
                          className="flex flex-wrap items-center gap-2 rounded-xl border border-[#222530] bg-[#090A0E] p-2.5"
                        >
                          <span className="w-20 font-mono-tech text-[11px] text-[#FF8A8E]">
                            {n.href}
                          </span>
                          <input
                            value={n.label}
                            onChange={(e) => {
                              const next = [...draft.navigation];
                              next[idx] = { ...n, label: e.target.value };
                              setDraft({ ...draft, navigation: next });
                            }}
                            className={`min-w-0 flex-1 ${inputClass}`}
                          />
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => {
                                if (idx === 0) return;
                                const next = [...draft.navigation];
                                [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                setDraft({
                                  ...draft,
                                  navigation: next.map((row, rIdx) => ({ ...row, displayOrder: rIdx + 1 })),
                                });
                              }}
                              className="min-h-[34px] rounded-lg border border-[#2D303B] px-2 text-xs text-[#C2BFB8] disabled:opacity-30"
                              title="Move up"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === draft.navigation.length - 1}
                              onClick={() => {
                                if (idx === draft.navigation.length - 1) return;
                                const next = [...draft.navigation];
                                [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                setDraft({
                                  ...draft,
                                  navigation: next.map((row, rIdx) => ({ ...row, displayOrder: rIdx + 1 })),
                                });
                              }}
                              className="min-h-[34px] rounded-lg border border-[#2D303B] px-2 text-xs text-[#C2BFB8] disabled:opacity-30"
                              title="Move down"
                            >
                              ↓
                            </button>
                          </div>
                          <label className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[#C2BFB8]">
                            <input
                              type="checkbox"
                              checked={n.isVisible}
                              onChange={(e) => {
                                const next = [...draft.navigation];
                                next[idx] = { ...n, isVisible: e.target.checked };
                                setDraft({ ...draft, navigation: next });
                              }}
                              className="accent-[#D1232B]"
                            />
                            Show
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card 02 // SEO + AEO & GEO (AI SEO Keywords & Discovery) */}
                  <div className="studio-cyber-card flex flex-col gap-3.5 rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                          SEO + AEO &amp; GEO (AI SEO)
                        </p>
                        <h3 className="font-cyber text-base font-bold text-[#F4F1EA]">
                          Search Keywords, Answer Engine &amp; Generative AI Discovery
                        </h3>
                      </div>
                      <a
                        href="/llms.txt"
                        target="_blank"
                        rel="noreferrer noopener"
                        className="rounded-lg border border-[#38B87C]/45 bg-[#38B87C]/12 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#38B87C] hover:bg-[#38B87C]/20"
                      >
                        View /llms.txt -&gt;
                      </a>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Site Title</label>
                        <input
                          value={draft.metadata.siteTitle}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, siteTitle: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Canonical URL (optional)</label>
                        <input
                          value={draft.metadata.canonicalUrl || ""}
                          placeholder="https://yourdomain.com"
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, canonicalUrl: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#9B9EA8]">Meta Description</label>
                      <textarea
                        rows={2}
                        value={draft.metadata.metaDescription}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            metadata: { ...draft.metadata, metaDescription: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#252834] bg-[#090A0E] p-2.5 text-xs text-[#F4F1EA]"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Open Graph Title</label>
                        <input
                          value={draft.metadata.ogTitle}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, ogTitle: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Open Graph Description</label>
                        <input
                          value={draft.metadata.ogDescription}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: { ...draft.metadata, ogDescription: e.target.value },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>
                    </div>

                    {/* SEO Keywords Tags */}
                    <div className="border-t border-[#222530] pt-3">
                      <label className="block text-[11px] text-[#9B9EA8]">SEO Keywords Tags</label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(draft.metadata.seoKeywords || []).map((kw) => (
                          <span
                            key={kw}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#2D303B] bg-[#0B0B0D] px-2.5 py-1 font-mono-tech text-[10px] text-[#F4F1EA]"
                          >
                            <span>{kw}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  metadata: {
                                    ...draft.metadata,
                                    seoKeywords: (draft.metadata.seoKeywords || []).filter((k) => k !== kw),
                                  },
                                })
                              }
                              className="text-[#FF6B70] hover:text-white"
                            >
                              x
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <input
                          value={seoKwInput}
                          onChange={(e) => setSeoKwInput(e.target.value)}
                          placeholder="Add SEO keyword (e.g. FastAPI Engineer)..."
                          className={`flex-1 ${inputClass}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = seoKwInput.trim();
                            if (!next || (draft.metadata.seoKeywords || []).includes(next)) return;
                            setDraft({
                              ...draft,
                              metadata: {
                                ...draft.metadata,
                                seoKeywords: [...(draft.metadata.seoKeywords || []), next],
                              },
                            });
                            setSeoKwInput("");
                          }}
                          className="min-h-[38px] rounded-lg border border-[#D1232B]/60 bg-[#D1232B]/15 px-3 text-xs font-semibold text-[#FF8A8E]"
                        >
                          + Keyword
                        </button>
                      </div>
                    </div>

                    {/* AEO & GEO Summary + Keywords */}
                    <div className="border-t border-[#222530] pt-3">
                      <label className="block text-[11px] text-[#9B9EA8]">
                        AEO &amp; GEO AI Summary (Used in FAQPage JSON-LD &amp; /llms.txt)
                      </label>
                      <textarea
                        rows={2}
                        value={draft.metadata.aiSummary || ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            metadata: { ...draft.metadata, aiSummary: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#252834] bg-[#090A0E] p-2.5 text-xs text-[#F4F1EA]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#9B9EA8]">
                        AEO &amp; GEO Keywords (AI SEO Topics &amp; Intent Phrases)
                      </label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(draft.metadata.aiTopics || []).map((topic) => (
                          <span
                            key={topic}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#38B87C]/35 bg-[#38B87C]/10 px-2.5 py-1 font-mono-tech text-[10px] text-[#38B87C]"
                          >
                            <span>{topic}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  metadata: {
                                    ...draft.metadata,
                                    aiTopics: (draft.metadata.aiTopics || []).filter((t) => t !== topic),
                                  },
                                })
                              }
                              className="text-[#FF8A8E] hover:text-white"
                            >
                              x
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <input
                          value={aiTopicInput}
                          onChange={(e) => setAiTopicInput(e.target.value)}
                          placeholder="Add AEO / GEO AI keyword (e.g. RAG Evaluation Pipelines)..."
                          className={`flex-1 ${inputClass}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = aiTopicInput.trim();
                            if (!next || (draft.metadata.aiTopics || []).includes(next)) return;
                            setDraft({
                              ...draft,
                              metadata: {
                                ...draft.metadata,
                                aiTopics: [...(draft.metadata.aiTopics || []), next],
                              },
                            });
                            setAiTopicInput("");
                          }}
                          className="min-h-[38px] rounded-lg border border-[#38B87C]/55 bg-[#38B87C]/15 px-3 text-xs font-semibold text-[#38B87C]"
                        >
                          + AEO/GEO Keyword
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 03 // AI Signal Wire Controls, Sources & Live Article Inspector */}
                  <div className="studio-cyber-card flex flex-col gap-3.5 rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                          AI Signal Wire &amp; Sources
                        </p>
                        <h3 className="font-cyber text-base font-bold text-[#F4F1EA]">
                          Live Tech News, AI Motivation Quotes &amp; AI Taglines
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => void refreshAiFeedPreview(true)}
                        disabled={loadingAiFeed}
                        className="min-h-[32px] rounded-lg border border-[#38B87C]/45 bg-[#38B87C]/12 px-3 font-mono-tech text-[10px] font-semibold text-[#38B87C] hover:bg-[#38B87C]/20"
                      >
                        {loadingAiFeed ? "Fetching..." : "Refresh Sources"}
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Content Feed Mode</label>
                        <select
                          value={draft.metadata.aiPulseMode || "auto"}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              metadata: {
                                ...draft.metadata,
                                aiPulseMode: e.target.value as PortfolioSnapshot["metadata"]["aiPulseMode"],
                              },
                            })
                          }
                          className={`mt-1 ${inputClass}`}
                        >
                          <option value="auto">Auto (Live Tech News + Quotes + Taglines)</option>
                          <option value="news">Live Tech News Only</option>
                          <option value="motivation">AI Motivation Quotes Only</option>
                          <option value="tagline">AI-Related Taglines Only</option>
                          <option value="custom">Custom Lines Only</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#9B9EA8]">Rotation Cadence</label>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {[
                            { val: 15, label: "15s" },
                            { val: 30, label: "30s" },
                            { val: 45, label: "45s" },
                            { val: 60, label: "60s" },
                            { val: 0, label: "Static" },
                          ].map((opt) => {
                            const active = (draft.metadata.aiPulseIntervalSec ?? 30) === opt.val;
                            return (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    metadata: { ...draft.metadata, aiPulseIntervalSec: opt.val },
                                  })
                                }
                                className={`min-h-[38px] rounded-lg border px-2.5 font-mono-tech text-[11px] transition-colors ${
                                  active
                                    ? "border-[#D1232B] bg-[#D1232B] text-white"
                                    : "border-[#252834] bg-[#090A0E] text-[#9B9EA8] hover:text-[#F4F1EA]"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Active Feed Pools (No cryptic Search Query Filter) */}
                    <div className="border-t border-[#222530] pt-3">
                      <label className="block text-[11px] text-[#9B9EA8]">
                        Active Feed Pools &amp; Live News APIs
                      </label>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {[
                          { id: "hn", label: "Live Tech News (HN)" },
                          { id: "devto", label: "Live AI News (Dev.to)" },
                          { id: "motivation", label: "AI Motivation Quotes" },
                          { id: "tagline", label: "AI-Related Taglines" },
                        ].map((src) => {
                          const currentSources = draft.metadata.aiPulseSources || [
                            "hn",
                            "devto",
                            "motivation",
                            "tagline",
                          ];
                          const enabled = currentSources.includes(src.id);
                          return (
                            <button
                              key={src.id}
                              type="button"
                              onClick={() => {
                                const next = enabled
                                  ? currentSources.filter((s) => s !== src.id)
                                  : [...currentSources, src.id];
                                setDraft({
                                  ...draft,
                                  metadata: {
                                    ...draft.metadata,
                                    aiPulseSources: next.length > 0 ? next : ["motivation"],
                                  },
                                });
                              }}
                              className={`rounded-full border px-2.5 py-1 font-mono-tech text-[10px] transition-colors ${
                                enabled
                                  ? "border-[#38B87C]/50 bg-[#38B87C]/15 text-[#38B87C]"
                                  : "border-[#2D303B] bg-[#090A0E] text-[#7A7E8C]"
                              }`}
                            >
                              {enabled ? "ON · " : "OFF · "}
                              {src.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#9B9EA8]">
                        Custom AI Notes / Motivation Lines (one per line)
                      </label>
                      <textarea
                        rows={2}
                        value={(draft.metadata.aiPulseCustomItems || []).join("\n")}
                        placeholder="Add custom quotes, AI focus notes, or motivation lines..."
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            metadata: {
                              ...draft.metadata,
                              aiPulseCustomItems: e.target.value
                                .split("\n")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#252834] bg-[#090A0E] p-2.5 text-xs text-[#F4F1EA]"
                      />
                    </div>

                    {/* Live Source Status + Fetched Feed Items Inspector */}
                    <div className="border-t border-[#222530] pt-3">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FF8A8E]">
                          Live Source Health &amp; Dispatches ({aiFeedPreviewItems.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {aiFeedSourcesSummary.map((s) => (
                            <span
                              key={s.id}
                              className="rounded border border-[#2D303B] bg-[#090A0E] px-2 py-0.5 font-mono-tech text-[9px] text-[#A6A39B]"
                              title={s.endpoint}
                            >
                              {s.name}: {s.count}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-1">
                        {aiFeedPreviewItems.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-start justify-between gap-2 rounded-lg border border-[#222530] bg-[#090A0E] px-3 py-2 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-[#D1232B]/20 px-1.5 py-0.5 font-mono-tech text-[9px] text-[#FF8A8E]">
                                  {item.sourceName}
                                </span>
                                <span className="font-mono-tech text-[9px] text-[#7A7E8C]">
                                  {item.label}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-xs font-medium text-[#F4F1EA]">
                                {item.title}
                              </p>
                            </div>
                            {item.url.startsWith("http") && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="shrink-0 font-mono-tech text-[10px] text-[#38B87C] hover:underline"
                              >
                                Source -&gt;
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {section === "versions" && (
                <div className="studio-cyber-card flex flex-col gap-4 rounded-2xl p-5">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF6B70]">
                      09 · Snapshot Time Machine
                    </p>
                    <h2 className="font-cyber mt-0.5 text-base font-bold text-[#F4F1EA]">
                      Version History ({versions.length})
                    </h2>
                  </div>
                  {versions.length === 0 ? (
                    <p className="text-sm text-[#7A7E8C]">
                      Snapshots appear automatically whenever drafts are saved or published live.
                    </p>
                  ) : (
                    <div className="relative ml-2 max-h-[540px] overflow-y-auto border-l-2 border-[#2D303B] pl-5 pr-1">
                      {versions.map((v, idx) => (
                        <div key={v.id} className="relative mb-3 last:mb-0">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-[26px] top-3 h-2.5 w-2.5 rounded-full ${
                              idx === 0 ? "bg-[#38B87C]" : "bg-[#D1232B]/70"
                            }`}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#222530] bg-[#090A0E] px-3.5 py-2.5">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-cyber text-xs font-bold text-[#F4F1EA]">
                                  v{v.versionNumber}
                                </span>
                                <span className="rounded bg-[#38B87C]/12 px-1.5 py-0.5 font-mono-tech text-[10px] uppercase text-[#38B87C]">
                                  {v.action}
                                </span>
                                {idx === 0 && (
                                  <span className="rounded bg-[#D1232B]/20 px-1.5 py-0.5 font-mono-tech text-[9px] text-[#FF8A8E]">
                                    LATEST
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 font-mono-tech text-[10px] text-[#7A7E8C]">
                                {v.createdAt}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRestoreVersion(v.id)}
                              className="min-h-[32px] rounded-lg border border-[#252834] px-3 text-xs text-[#FF6B70] transition-colors hover:border-[#D1232B] hover:bg-[#D1232B] hover:text-white"
                            >
                              Restore Snapshot
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Equal 50/50 Right Side Preview Simulator */}
          {layoutMode !== "editor" && (
            <div
              data-testid="studio-preview-region"
              className={`min-w-0 h-[520px] lg:sticky lg:top-[72px] lg:h-[calc(100dvh-96px)] ${
                layoutMode === "split" ? "lg:col-span-6" : "lg:col-span-12"
              }`}
            >
              <LivePreviewPane
                draft={draft}
                published={published}
                activeSectionId={activePreviewSection}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
