import crypto from "node:crypto";
import type Database from "better-sqlite3";
import { getDb } from "./index";
import { ensureSeeded } from "./seed";
import type {
  AchievementItem,
  ContactSettings,
  ContentVersionRecord,
  EducationItem,
  ExperienceItem,
  LabNoteItem,
  MediaAsset,
  NavigationItem,
  PortfolioSnapshot,
  ProfileContent,
  ProjectItem,
  PublishStatus,
  SiteMetadata,
  SkillCategory,
  SkillItem,
  SocialLinkItem,
} from "../types";

function dbReady(): Database.Database {
  const db = getDb();
  ensureSeeded(db);
  return db;
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getPortfolioSnapshot(mode: PublishStatus = "published"): PortfolioSnapshot {
  const db = dbReady();

  const pRow = db.prepare("SELECT * FROM profile WHERE status = ?").get(mode) as Record<string, string>;
  const profile: ProfileContent = {
    id: pRow.id,
    name: pRow.name,
    roleTitle: pRow.role_title,
    tagline: pRow.tagline,
    introLead: pRow.intro_lead,
    aboutHeadline: pRow.about_headline,
    aboutParagraphs: parseJson<string[]>(pRow.about_paragraphs_json, []),
    philosophy: pRow.philosophy,
    interests: parseJson<string[]>(pRow.interests_json, []),
    goals: pRow.goals,
    resumeUrl: pRow.resume_url || "",
    heroPhotoPath: pRow.hero_photo_path,
    introPhotoPath: pRow.intro_photo_path,
    aboutPhotoPath: pRow.about_photo_path,
    skillsPhotoPath: pRow.skills_photo_path,
    projectsPhotoPath: pRow.projects_photo_path,
    labPhotoPath: pRow.lab_photo_path,
    contactPhotoPath: pRow.contact_photo_path,
    status: mode,
    updatedAt: pRow.updated_at,
  };

  const expRows = db
    .prepare("SELECT * FROM experiences WHERE status = ? ORDER BY display_order ASC")
    .all(mode) as Array<Record<string, unknown>>;
  const experiences: ExperienceItem[] = expRows.map((r) => ({
    id: String(r.id),
    role: String(r.role),
    organization: String(r.organization),
    location: String(r.location),
    period: String(r.period),
    description: String(r.description),
    highlights: parseJson<string[]>(String(r.highlights_json), []),
    displayOrder: Number(r.display_order),
    isVisible: Boolean(r.is_visible),
    status: mode,
  }));

  const eduRows = db
    .prepare("SELECT * FROM education WHERE status = ? ORDER BY display_order ASC")
    .all(mode) as Array<Record<string, unknown>>;
  const education: EducationItem[] = eduRows.map((r) => ({
    id: String(r.id),
    degree: String(r.degree),
    institution: String(r.institution),
    location: String(r.location),
    period: String(r.period),
    details: String(r.details),
    displayOrder: Number(r.display_order),
    isVisible: Boolean(r.is_visible),
    status: mode,
  }));

  const achRows = db
    .prepare("SELECT * FROM achievements WHERE status = ? ORDER BY display_order ASC")
    .all(mode) as Array<Record<string, unknown>>;
  const achievements: AchievementItem[] = achRows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    issuer: String(r.issuer),
    year: String(r.year),
    description: String(r.description),
    displayOrder: Number(r.display_order),
    isVisible: Boolean(r.is_visible),
    status: mode,
  }));

  const skillRows = db
    .prepare("SELECT * FROM skills WHERE status = ? ORDER BY display_order ASC")
    .all(mode) as Array<Record<string, unknown>>;
  const skills: SkillItem[] = skillRows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    normalizedSlug: String(r.normalized_slug),
    category: String(r.category) as SkillCategory,
    description: String(r.description),
    logoUrl: String(r.logo_url),
    logoSource: String(r.logo_source) as SkillItem["logoSource"],
    isFeatured: Boolean(r.is_featured),
    isVisible: Boolean(r.is_visible),
    displayOrder: Number(r.display_order),
    status: mode,
  }));

  const projRows = db
    .prepare("SELECT * FROM projects WHERE status = ? ORDER BY display_order ASC")
    .all(mode) as Array<Record<string, unknown>>;
  const projects: ProjectItem[] = projRows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    indexLabel: String(r.index_label),
    category: String(r.category || "Applied AI"),
    title: String(r.title),
    subtitle: String(r.subtitle),
    shortDescription: String(r.short_description),
    problemStatement: String(r.problem_statement),
    proposedSolution: String(r.proposed_solution),
    features: parseJson<string[]>(String(r.features_json), []),
    keyAreas: parseJson<string[]>(String(r.key_areas_json), []),
    technologies: parseJson<string[]>(String(r.technologies_json), []),
    architectureSummary: String(r.architecture_summary),
    implementationDetails: String(r.implementation_details),
    coverImageUrl: String(r.cover_image_url),
    galleryImageUrls: parseJson<string[]>(String(r.gallery_image_urls_json), []),
    videoUrl: String(r.video_url),
    githubUrl: String(r.github_url),
    liveUrl: String(r.live_url),
    projectStatus: String(r.project_status) as ProjectItem["projectStatus"],
    personalContribution: String(r.personal_contribution),
    challenges: parseJson<string[]>(String(r.challenges_json), []),
    learnings: parseJson<string[]>(String(r.learnings_json), []),
    timeline: String(r.timeline),
    isFeatured: Boolean(r.is_featured),
    isVisible: Boolean(r.is_visible),
    displayOrder: Number(r.display_order),
    status: mode,
    updatedAt: String(r.updated_at),
  }));

  const labRows = db
    .prepare("SELECT * FROM lab_notes WHERE status = ? ORDER BY display_order ASC")
    .all(mode) as Array<Record<string, unknown>>;
  const labNotes: LabNoteItem[] = labRows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    focusArea: String(r.focus_area),
    summary: String(r.summary),
    topics: parseJson<string[]>(String(r.topics_json), []),
    displayOrder: Number(r.display_order),
    isVisible: Boolean(r.is_visible),
    status: mode,
  }));

  const cRow = db.prepare("SELECT * FROM contact_settings WHERE status = ?").get(mode) as Record<
    string,
    unknown
  >;
  const contact: ContactSettings = {
    id: String(cRow.id),
    headline: String(cRow.headline),
    subheadline: String(cRow.subheadline),
    email: String(cRow.email),
    locationLabel: String(cRow.location_label),
    githubUrl: String(cRow.github_url),
    linkedinUrl: String(cRow.linkedin_url),
    otherLinks: parseJson<SocialLinkItem[]>(String(cRow.other_links_json), []),
    availabilityNote: String(cRow.availability_note),
    formEnabled: Boolean(cRow.form_enabled),
    status: mode,
  };

  const navRows = db
    .prepare("SELECT * FROM navigation_items WHERE status = ? ORDER BY display_order ASC")
    .all(mode) as Array<Record<string, unknown>>;
  const navigation: NavigationItem[] = navRows.map((r) => ({
    id: String(r.id),
    label: String(r.label),
    href: String(r.href),
    displayOrder: Number(r.display_order),
    isVisible: Boolean(r.is_visible),
  }));

  const mRow = db.prepare("SELECT * FROM site_metadata WHERE status = ?").get(mode) as Record<
    string,
    unknown
  >;
  const metadata: SiteMetadata = {
    id: String(mRow.id),
    siteTitle: String(mRow.site_title),
    metaDescription: String(mRow.meta_description),
    ogTitle: String(mRow.og_title),
    ogDescription: String(mRow.og_description),
    seoKeywords: parseJson<string[]>(String(mRow.seo_keywords_json || "[]"), [
      "Applied AI Engineer",
      "LLMs",
      "Multi-Agent Systems",
      "RAG",
      "Computer Vision",
    ]),
    aiSummary: String(
      mRow.ai_summary ||
        "Sabarivasan is an Applied AI Engineer building LLM agents, RAG systems, and computer vision applications."
    ),
    aiTopics: parseJson<string[]>(String(mRow.ai_topics_json || "[]"), [
      "Generative AI",
      "Agentic AI",
      "RAG Pipelines",
      "Computer Vision",
    ]),
    canonicalUrl: String(mRow.canonical_url || ""),
    introEnabled: Boolean(mRow.intro_enabled),
    aiPulseMode: (["motivation", "tagline", "custom"].includes(String(mRow.ai_pulse_mode))
      ? String(mRow.ai_pulse_mode)
      : "auto") as SiteMetadata["aiPulseMode"],
    aiPulseIntervalSec: Number(mRow.ai_pulse_interval_sec ?? 30),
    aiPulseSources: parseJson<string[]>(
      String(mRow.ai_pulse_sources_json || '["motivation","tagline"]'),
      ["motivation", "tagline"]
    ).filter((s) => s === "motivation" || s === "tagline"),
    aiPulseQuery: String(mRow.ai_pulse_query || ""),
    aiPulseCustomItems: parseJson<string[]>(String(mRow.ai_pulse_custom_items_json || "[]"), []),
    projectsKicker: String(mRow.projects_kicker || "01 / Selected Work"),
    projectsHeading: String(mRow.projects_heading || "Engineered Systems"),
    projectsSummary: String(
      mRow.projects_summary ||
        "Applied AI agents, retrieval architectures, and computer vision pipelines engineered from research through production."
    ),
    skillsKicker: String(mRow.skills_kicker || "Skills & Stack"),
    skillsHeading: String(mRow.skills_heading || "Technical Domains"),
    heroImageScale: Number(mRow.hero_image_scale ?? 108),
    projectsImageScale: Number(mRow.projects_image_scale ?? mRow.section_image_scale ?? 108),
    skillsImageScale: Number(mRow.skills_image_scale ?? mRow.section_image_scale ?? 108),
    aboutImageScale: Number(mRow.about_image_scale ?? mRow.section_image_scale ?? 108),
    contactImageScale: Number(mRow.contact_image_scale ?? mRow.section_image_scale ?? 108),
    sectionImageScale: Number(mRow.section_image_scale ?? 108),
  };

  return {
    mode,
    profile,
    experiences: mode === "published" ? experiences.filter((e) => e.isVisible) : experiences,
    education: mode === "published" ? education.filter((e) => e.isVisible) : education,
    achievements: mode === "published" ? achievements.filter((a) => a.isVisible) : achievements,
    skills: mode === "published" ? skills.filter((s) => s.isVisible) : skills,
    projects: mode === "published" ? projects.filter((p) => p.isVisible) : projects,
    labNotes: mode === "published" ? labNotes.filter((l) => l.isVisible) : labNotes,
    contact,
    navigation: mode === "published" ? navigation.filter((n) => n.isVisible) : navigation,
    metadata,
  };
}

export function getPublishedProjectBySlug(slug: string): ProjectItem | null {
  const snap = getPortfolioSnapshot("published");
  return snap.projects.find((p) => p.slug === slug) || null;
}

export function recordContentVersion(
  entityType: string,
  entityId: string,
  action: "save_draft" | "publish" | "restore",
  snapshot: unknown
): ContentVersionRecord {
  const db = dbReady();
  const row = db
    .prepare(
      "SELECT COALESCE(MAX(version_number), 0) as max_v FROM content_versions WHERE entity_type = ? AND entity_id = ?"
    )
    .get(entityType, entityId) as { max_v: number };
  const versionNumber = Number(row.max_v) + 1;
  const id = `ver-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();
  const snapshotJson = JSON.stringify(snapshot);
  db.prepare(
    "INSERT INTO content_versions (id, entity_type, entity_id, version_number, action, snapshot_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, entityType, entityId, versionNumber, action, snapshotJson, createdAt);
  return { id, entityType, entityId, versionNumber, action, snapshotJson, createdAt };
}

export function listContentVersions(limit = 40): ContentVersionRecord[] {
  const db = dbReady();
  const rows = db
    .prepare("SELECT * FROM content_versions ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    entityType: String(r.entity_type),
    entityId: String(r.entity_id),
    versionNumber: Number(r.version_number),
    action: String(r.action) as ContentVersionRecord["action"],
    snapshotJson: String(r.snapshot_json),
    createdAt: String(r.created_at),
  }));
}

export function computeMediaUsage(storagePath: string): string[] {
  const db = dbReady();
  const usedBy: string[] = [];

  const profiles = db.prepare("SELECT * FROM profile").all() as Array<Record<string, string>>;
  for (const p of profiles) {
    const slots = [
      ["hero", p.hero_photo_path],
      ["intro", p.intro_photo_path],
      ["about", p.about_photo_path],
      ["skills", p.skills_photo_path],
      ["projects", p.projects_photo_path],
      ["lab", p.lab_photo_path],
      ["contact", p.contact_photo_path],
    ];
    for (const [slot, val] of slots) {
      if (val === storagePath) usedBy.push(`Profile (${p.status}: ${slot})`);
    }
  }

  const projects = db
    .prepare("SELECT title, status, cover_image_url, gallery_image_urls_json FROM projects")
    .all() as Array<Record<string, string>>;
  for (const proj of projects) {
    if (
      proj.cover_image_url === storagePath ||
      parseJson<string[]>(proj.gallery_image_urls_json, []).includes(storagePath)
    ) {
      usedBy.push(`Project "${proj.title}" (${proj.status})`);
    }
  }

  const skills = db
    .prepare("SELECT name, status, logo_url FROM skills WHERE logo_url = ?")
    .all(storagePath) as Array<Record<string, string>>;
  for (const sk of skills) {
    usedBy.push(`Skill "${sk.name}" (${sk.status})`);
  }

  return Array.from(new Set(usedBy));
}

export function listMediaAssets(): MediaAsset[] {
  const db = dbReady();
  const rows = db
    .prepare("SELECT * FROM media_assets ORDER BY created_at DESC")
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => {
    const storagePath = String(r.storage_path);
    const usedBy = computeMediaUsage(storagePath);
    return {
      id: String(r.id),
      filename: String(r.filename),
      storagePath,
      mimeType: String(r.mime_type),
      byteSize: Number(r.byte_size),
      width: Number(r.width),
      height: Number(r.height),
      altText: String(r.alt_text),
      category: String(r.category) as MediaAsset["category"],
      createdAt: String(r.created_at),
      usageCount: usedBy.length,
      usedBy,
    };
  });
}

export function publishAllDraftToLive(): void {
  const db = dbReady();
  const draft = getPortfolioSnapshot("draft");
  const now = new Date().toISOString();

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE profile SET
        name = ?, role_title = ?, tagline = ?, intro_lead = ?, about_headline = ?,
        about_paragraphs_json = ?, philosophy = ?, interests_json = ?, goals = ?, resume_url = ?,
        hero_photo_path = ?, intro_photo_path = ?, about_photo_path = ?, skills_photo_path = ?,
        projects_photo_path = ?, lab_photo_path = ?, contact_photo_path = ?,
        updated_at = ?
      WHERE status = 'published'
    `).run(
      draft.profile.name,
      draft.profile.roleTitle,
      draft.profile.tagline,
      draft.profile.introLead,
      draft.profile.aboutHeadline,
      JSON.stringify(draft.profile.aboutParagraphs),
      draft.profile.philosophy,
      JSON.stringify(draft.profile.interests),
      draft.profile.goals,
      draft.profile.resumeUrl,
      draft.profile.heroPhotoPath,
      draft.profile.introPhotoPath,
      draft.profile.aboutPhotoPath,
      draft.profile.skillsPhotoPath,
      draft.profile.projectsPhotoPath,
      draft.profile.labPhotoPath,
      draft.profile.contactPhotoPath,
      now
    );

    db.prepare("DELETE FROM experiences WHERE status = 'published'").run();
    const insExp = db.prepare(`
      INSERT INTO experiences (id, status, role, organization, location, period, description, highlights_json, display_order, is_visible, updated_at)
      VALUES (?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const e of draft.experiences) {
      insExp.run(
        `${e.id.replace(/-draft$/, "")}-published`,
        e.role,
        e.organization,
        e.location,
        e.period,
        e.description,
        JSON.stringify(e.highlights),
        e.displayOrder,
        e.isVisible ? 1 : 0,
        now
      );
    }

    db.prepare("DELETE FROM education WHERE status = 'published'").run();
    const insEdu = db.prepare(`
      INSERT INTO education (id, status, degree, institution, location, period, details, display_order, is_visible, updated_at)
      VALUES (?, 'published', ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const ed of draft.education) {
      insEdu.run(
        `${ed.id.replace(/-draft$/, "")}-published`,
        ed.degree,
        ed.institution,
        ed.location,
        ed.period,
        ed.details,
        ed.displayOrder,
        ed.isVisible ? 1 : 0,
        now
      );
    }

    db.prepare("DELETE FROM achievements WHERE status = 'published'").run();
    const insAch = db.prepare(`
      INSERT INTO achievements (id, status, title, issuer, year, description, display_order, is_visible, updated_at)
      VALUES (?, 'published', ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of draft.achievements) {
      insAch.run(
        `${a.id.replace(/-draft$/, "")}-published`,
        a.title,
        a.issuer,
        a.year,
        a.description,
        a.displayOrder,
        a.isVisible ? 1 : 0,
        now
      );
    }

    db.prepare("DELETE FROM skills WHERE status = 'published'").run();
    const insSkill = db.prepare(`
      INSERT INTO skills (id, status, name, normalized_slug, category, description, logo_url, logo_source, is_featured, is_visible, display_order, updated_at)
      VALUES (?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const sk of draft.skills) {
      insSkill.run(
        `${sk.id.replace(/-draft$/, "")}-published`,
        sk.name,
        sk.normalizedSlug,
        sk.category,
        sk.description,
        sk.logoUrl,
        sk.logoSource,
        sk.isFeatured ? 1 : 0,
        sk.isVisible ? 1 : 0,
        sk.displayOrder,
        now
      );
    }

    db.prepare("DELETE FROM projects WHERE status = 'published'").run();
    const insProj = db.prepare(`
      INSERT INTO projects (
        id, status, slug, index_label, category, title, subtitle, short_description,
        problem_statement, proposed_solution, features_json, key_areas_json,
        technologies_json, architecture_summary, implementation_details,
        cover_image_url, gallery_image_urls_json, video_url, github_url, live_url,
        project_status, personal_contribution, challenges_json, learnings_json,
        timeline, is_featured, is_visible, display_order, updated_at
      ) VALUES (?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of draft.projects) {
      insProj.run(
        `${p.id.replace(/-draft$/, "")}-published`,
        p.slug,
        p.indexLabel,
        p.category || "Applied AI",
        p.title,
        p.subtitle,
        p.shortDescription,
        p.problemStatement,
        p.proposedSolution,
        JSON.stringify(p.features),
        JSON.stringify(p.keyAreas),
        JSON.stringify(p.technologies),
        p.architectureSummary,
        p.implementationDetails,
        p.coverImageUrl,
        JSON.stringify(p.galleryImageUrls),
        p.videoUrl,
        p.githubUrl,
        p.liveUrl,
        p.projectStatus,
        p.personalContribution,
        JSON.stringify(p.challenges),
        JSON.stringify(p.learnings),
        p.timeline,
        p.isFeatured ? 1 : 0,
        p.isVisible ? 1 : 0,
        p.displayOrder,
        now
      );
    }

    db.prepare("DELETE FROM lab_notes WHERE status = 'published'").run();
    const insLab = db.prepare(`
      INSERT INTO lab_notes (id, status, slug, title, focus_area, summary, topics_json, display_order, is_visible, updated_at)
      VALUES (?, 'published', ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const l of draft.labNotes) {
      insLab.run(
        `${l.id.replace(/-draft$/, "")}-published`,
        l.slug,
        l.title,
        l.focusArea,
        l.summary,
        JSON.stringify(l.topics),
        l.displayOrder,
        l.isVisible ? 1 : 0,
        now
      );
    }

    db.prepare(`
      UPDATE contact_settings SET
        headline = ?, subheadline = ?, email = ?, location_label = ?,
        github_url = ?, linkedin_url = ?, other_links_json = ?,
        availability_note = ?, form_enabled = ?, updated_at = ?
      WHERE status = 'published'
    `).run(
      draft.contact.headline,
      draft.contact.subheadline,
      draft.contact.email,
      draft.contact.locationLabel,
      draft.contact.githubUrl,
      draft.contact.linkedinUrl,
      JSON.stringify(draft.contact.otherLinks),
      draft.contact.availabilityNote,
      draft.contact.formEnabled ? 1 : 0,
      now
    );

    db.prepare("DELETE FROM navigation_items WHERE status = 'published'").run();
    const insNav = db.prepare(
      "INSERT INTO navigation_items (id, status, label, href, display_order, is_visible) VALUES (?, 'published', ?, ?, ?, ?)"
    );
    for (const n of draft.navigation) {
      insNav.run(`${n.id.replace(/-draft$/, "")}-published`, n.label, n.href, n.displayOrder, n.isVisible ? 1 : 0);
    }

    db.prepare(`
      UPDATE site_metadata SET
        site_title = ?, meta_description = ?, og_title = ?, og_description = ?,
        seo_keywords_json = ?, ai_summary = ?, ai_topics_json = ?, canonical_url = ?,
        intro_enabled = ?, ai_pulse_mode = ?, ai_pulse_interval_sec = ?,
        ai_pulse_sources_json = ?, ai_pulse_query = ?, ai_pulse_custom_items_json = ?,
        projects_kicker = ?, projects_heading = ?, projects_summary = ?,
        skills_kicker = ?, skills_heading = ?, hero_image_scale = ?,
        projects_image_scale = ?, skills_image_scale = ?, about_image_scale = ?, contact_image_scale = ?,
        section_image_scale = ?
      WHERE status = 'published'
    `).run(
      draft.metadata.siteTitle,
      draft.metadata.metaDescription,
      draft.metadata.ogTitle,
      draft.metadata.ogDescription,
      JSON.stringify(draft.metadata.seoKeywords || []),
      draft.metadata.aiSummary || "",
      JSON.stringify(draft.metadata.aiTopics || []),
      draft.metadata.canonicalUrl || "",
      draft.metadata.introEnabled ? 1 : 0,
      draft.metadata.aiPulseMode || "auto",
      draft.metadata.aiPulseIntervalSec ?? 30,
      JSON.stringify(draft.metadata.aiPulseSources || ["motivation", "tagline"]),
      draft.metadata.aiPulseQuery || "",
      JSON.stringify(draft.metadata.aiPulseCustomItems || []),
      draft.metadata.projectsKicker || "01 / Selected Work",
      draft.metadata.projectsHeading || "Engineered Systems",
      draft.metadata.projectsSummary || "",
      draft.metadata.skillsKicker || "Skills & Stack",
      draft.metadata.skillsHeading || "Technical Domains",
      draft.metadata.heroImageScale ?? 108,
      draft.metadata.projectsImageScale ?? draft.metadata.sectionImageScale ?? 108,
      draft.metadata.skillsImageScale ?? draft.metadata.sectionImageScale ?? 108,
      draft.metadata.aboutImageScale ?? draft.metadata.sectionImageScale ?? 108,
      draft.metadata.contactImageScale ?? draft.metadata.sectionImageScale ?? 108,
      draft.metadata.sectionImageScale ?? 108
    );
  });

  tx();
  recordContentVersion("portfolio", "full-snapshot", "publish", draft);
}
