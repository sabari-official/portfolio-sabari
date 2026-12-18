import type Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

let dbInstance: Database.Database | null = null;

export function getDbPath(): string {
  const configured = process.env.DATABASE_PATH || "./data/portfolio.db";
  return path.isAbsolute(configured) ? configured : path.join(process.cwd(), configured);
}

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const BetterSqlite3 = require("better-sqlite3") as typeof import("better-sqlite3");
  const db = new BetterSqlite3(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  initSchema(db);
  dbInstance = db;
  return db;
}

export function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      tagline TEXT NOT NULL,
      intro_lead TEXT NOT NULL,
      about_headline TEXT NOT NULL,
      about_paragraphs_json TEXT NOT NULL,
      philosophy TEXT NOT NULL,
      interests_json TEXT NOT NULL,
      goals TEXT NOT NULL,
      resume_url TEXT NOT NULL DEFAULT '',
      hero_photo_path TEXT NOT NULL,
      intro_photo_path TEXT NOT NULL,
      about_photo_path TEXT NOT NULL,
      skills_photo_path TEXT NOT NULL,
      projects_photo_path TEXT NOT NULL,
      lab_photo_path TEXT NOT NULL,
      contact_photo_path TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      role TEXT NOT NULL,
      organization TEXT NOT NULL,
      location TEXT NOT NULL,
      period TEXT NOT NULL,
      description TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS education (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      degree TEXT NOT NULL,
      institution TEXT NOT NULL,
      location TEXT NOT NULL,
      period TEXT NOT NULL,
      details TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      year TEXT NOT NULL,
      description TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      name TEXT NOT NULL,
      normalized_slug TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      logo_source TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      slug TEXT NOT NULL,
      index_label TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Applied AI',
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      short_description TEXT NOT NULL,
      problem_statement TEXT NOT NULL,
      proposed_solution TEXT NOT NULL,
      features_json TEXT NOT NULL,
      key_areas_json TEXT NOT NULL,
      technologies_json TEXT NOT NULL,
      architecture_summary TEXT NOT NULL,
      implementation_details TEXT NOT NULL,
      cover_image_url TEXT NOT NULL,
      gallery_image_urls_json TEXT NOT NULL,
      video_url TEXT NOT NULL,
      github_url TEXT NOT NULL,
      live_url TEXT NOT NULL,
      project_status TEXT NOT NULL,
      personal_contribution TEXT NOT NULL,
      challenges_json TEXT NOT NULL,
      learnings_json TEXT NOT NULL,
      timeline TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(slug, status)
    );

    CREATE TABLE IF NOT EXISTS lab_notes (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      focus_area TEXT NOT NULL,
      summary TEXT NOT NULL,
      topics_json TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      storage_path TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      byte_size INTEGER NOT NULL,
      width INTEGER NOT NULL DEFAULT 0,
      height INTEGER NOT NULL DEFAULT 0,
      alt_text TEXT NOT NULL,
      category TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_settings (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      headline TEXT NOT NULL,
      subheadline TEXT NOT NULL,
      email TEXT NOT NULL,
      location_label TEXT NOT NULL,
      github_url TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      other_links_json TEXT NOT NULL,
      availability_note TEXT NOT NULL,
      form_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS navigation_items (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      label TEXT NOT NULL,
      href TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS site_metadata (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
      site_title TEXT NOT NULL,
      meta_description TEXT NOT NULL,
      og_title TEXT NOT NULL,
      og_description TEXT NOT NULL,
      seo_keywords_json TEXT NOT NULL DEFAULT '[]',
      ai_summary TEXT NOT NULL DEFAULT '',
      ai_topics_json TEXT NOT NULL DEFAULT '[]',
      canonical_url TEXT NOT NULL DEFAULT '',
      intro_enabled INTEGER NOT NULL DEFAULT 1,
      ai_pulse_mode TEXT NOT NULL DEFAULT 'auto',
      ai_pulse_interval_sec INTEGER NOT NULL DEFAULT 30,
      ai_pulse_sources_json TEXT NOT NULL DEFAULT '["motivation","tagline"]',
      ai_pulse_query TEXT NOT NULL DEFAULT '',
      ai_pulse_custom_items_json TEXT NOT NULL DEFAULT '[]',
      projects_kicker TEXT NOT NULL DEFAULT '01 / Selected Work',
      projects_heading TEXT NOT NULL DEFAULT 'Engineered Systems',
      projects_summary TEXT NOT NULL DEFAULT 'Applied AI agents, retrieval architectures, and computer vision pipelines engineered from research through production.',
      skills_kicker TEXT NOT NULL DEFAULT 'Skills & Stack',
      skills_heading TEXT NOT NULL DEFAULT 'Technical Domains',
      hero_image_scale INTEGER NOT NULL DEFAULT 108,
      projects_image_scale INTEGER NOT NULL DEFAULT 108,
      skills_image_scale INTEGER NOT NULL DEFAULT 108,
      about_image_scale INTEGER NOT NULL DEFAULT 108,
      contact_image_scale INTEGER NOT NULL DEFAULT 108,
      section_image_scale INTEGER NOT NULL DEFAULT 108
    );

    CREATE TABLE IF NOT EXISTS content_versions (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      version_number INTEGER NOT NULL,
      action TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      ip_hash TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      reset_at INTEGER NOT NULL
    );
  `);

  // Safe migration for existing databases
  const cols = db.prepare("PRAGMA table_info(profile)").all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === "resume_url")) {
    db.exec("ALTER TABLE profile ADD COLUMN resume_url TEXT NOT NULL DEFAULT ''");
  }
  if (cols.some((c) => c.name === "case_study_photo_path")) {
    db.exec("ALTER TABLE profile DROP COLUMN case_study_photo_path");
  }
  const projCols = db.prepare("PRAGMA table_info(projects)").all() as Array<{ name: string }>;
  if (!projCols.some((c) => c.name === "category")) {
    db.exec("ALTER TABLE projects ADD COLUMN category TEXT NOT NULL DEFAULT 'Applied AI'");
    db.prepare("UPDATE projects SET category = 'Agentic AI' WHERE slug = 'guardian-ai'").run();
    db.prepare("UPDATE projects SET category = 'Computer Vision' WHERE slug = 'kurinji-explorer'").run();
    db.prepare("UPDATE projects SET category = 'RAG & LLM Systems' WHERE slug LIKE '%document%'").run();
    db.prepare("UPDATE projects SET project_status = 'Completed' WHERE project_status IN ('In Development', 'Research')").run();
  }
  if (projCols.some((c) => c.name === "linked_case_study_slug")) {
    db.exec("ALTER TABLE projects DROP COLUMN linked_case_study_slug");
  }
  const metaCols = db.prepare("PRAGMA table_info(site_metadata)").all() as Array<{ name: string }>;
  if (!metaCols.some((c) => c.name === "ai_pulse_mode")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN ai_pulse_mode TEXT NOT NULL DEFAULT 'auto'");
  }
  if (!metaCols.some((c) => c.name === "ai_pulse_interval_sec")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN ai_pulse_interval_sec INTEGER NOT NULL DEFAULT 30");
  }
  if (!metaCols.some((c) => c.name === "ai_pulse_custom_items_json")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN ai_pulse_custom_items_json TEXT NOT NULL DEFAULT '[]'");
  }
  if (!metaCols.some((c) => c.name === "seo_keywords_json")) {
    db.exec(
      "ALTER TABLE site_metadata ADD COLUMN seo_keywords_json TEXT NOT NULL DEFAULT '[\"Applied AI Engineer\",\"LLMs\",\"Multi-Agent Systems\",\"RAG\",\"Computer Vision\",\"PyTorch\",\"FastAPI\",\"Next.js\"]'"
    );
  }
  if (!metaCols.some((c) => c.name === "ai_summary")) {
    db.exec(
      "ALTER TABLE site_metadata ADD COLUMN ai_summary TEXT NOT NULL DEFAULT 'Sabarivasan is an Applied AI Engineer specializing in Generative AI, Multi-Agent Systems, Retrieval-Augmented Generation (RAG), Computer Vision, and full-stack TypeScript/Python software engineering.'"
    );
  }
  if (!metaCols.some((c) => c.name === "ai_topics_json")) {
    db.exec(
      "ALTER TABLE site_metadata ADD COLUMN ai_topics_json TEXT NOT NULL DEFAULT '[\"Generative AI\",\"Agentic AI Systems\",\"Context-Aware RAG\",\"Computer Vision\",\"Full-Stack Engineering\"]'"
    );
  }
  if (!metaCols.some((c) => c.name === "canonical_url")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN canonical_url TEXT NOT NULL DEFAULT ''");
  }
  if (!metaCols.some((c) => c.name === "ai_pulse_sources_json")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN ai_pulse_sources_json TEXT NOT NULL DEFAULT '[\"motivation\",\"tagline\"]'");
  }
  if (!metaCols.some((c) => c.name === "ai_pulse_query")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN ai_pulse_query TEXT NOT NULL DEFAULT ''");
  }
  if (!metaCols.some((c) => c.name === "projects_kicker")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN projects_kicker TEXT NOT NULL DEFAULT '01 / Selected Work'");
  }
  if (!metaCols.some((c) => c.name === "projects_heading")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN projects_heading TEXT NOT NULL DEFAULT 'Engineered Systems'");
  }
  if (!metaCols.some((c) => c.name === "projects_summary")) {
    db.exec(
      "ALTER TABLE site_metadata ADD COLUMN projects_summary TEXT NOT NULL DEFAULT 'Applied AI agents, retrieval architectures, and computer vision pipelines engineered from research through production.'"
    );
  }
  if (!metaCols.some((c) => c.name === "skills_kicker")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN skills_kicker TEXT NOT NULL DEFAULT 'Skills & Stack'");
  }
  if (!metaCols.some((c) => c.name === "skills_heading")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN skills_heading TEXT NOT NULL DEFAULT 'Technical Domains'");
  }
  if (!metaCols.some((c) => c.name === "hero_image_scale")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN hero_image_scale INTEGER NOT NULL DEFAULT 108");
  }
  if (!metaCols.some((c) => c.name === "section_image_scale")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN section_image_scale INTEGER NOT NULL DEFAULT 108");
  }
  if (!metaCols.some((c) => c.name === "projects_image_scale")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN projects_image_scale INTEGER NOT NULL DEFAULT 108");
    db.exec("UPDATE site_metadata SET projects_image_scale = COALESCE(section_image_scale, 108)");
  }
  if (!metaCols.some((c) => c.name === "skills_image_scale")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN skills_image_scale INTEGER NOT NULL DEFAULT 108");
    db.exec("UPDATE site_metadata SET skills_image_scale = COALESCE(section_image_scale, 108)");
  }
  if (!metaCols.some((c) => c.name === "about_image_scale")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN about_image_scale INTEGER NOT NULL DEFAULT 108");
    db.exec("UPDATE site_metadata SET about_image_scale = COALESCE(section_image_scale, 108)");
  }
  if (!metaCols.some((c) => c.name === "contact_image_scale")) {
    db.exec("ALTER TABLE site_metadata ADD COLUMN contact_image_scale INTEGER NOT NULL DEFAULT 108");
    db.exec("UPDATE site_metadata SET contact_image_scale = COALESCE(section_image_scale, 108)");
  }

  // Migrate legacy project portrait placeholders to bespoke 16:9 project banners
  db.prepare(
    "UPDATE projects SET cover_image_url = '/uploads/projects/guardian-ai-banner.webp' WHERE slug = 'guardian-ai' AND (cover_image_url = '' OR cover_image_url = '/photos/about-thoughtful.webp')"
  ).run();
  db.prepare(
    "UPDATE projects SET cover_image_url = '/uploads/projects/kurinji-explorer-banner.webp' WHERE slug = 'kurinji-explorer' AND (cover_image_url = '' OR cover_image_url = '/photos/about-thoughtful.webp')"
  ).run();
  db.prepare(
    "UPDATE projects SET cover_image_url = '/uploads/projects/document-research-banner.webp' WHERE slug = 'intelligent-document-research-assistant' AND (cover_image_url = '' OR cover_image_url = '/photos/about-thoughtful.webp')"
  ).run();

  // Strip deprecated news feeds from AI tagline/motivation metadata & set authoritative canonical URL
  db.prepare(
    "UPDATE site_metadata SET ai_pulse_mode = 'auto' WHERE ai_pulse_mode = 'news'"
  ).run();
  db.prepare(
    "UPDATE site_metadata SET ai_pulse_sources_json = '[\"motivation\",\"tagline\"]' WHERE ai_pulse_sources_json LIKE '%hn%' OR ai_pulse_sources_json LIKE '%devto%' OR ai_pulse_sources_json LIKE '%curated%'"
  ).run();
  db.prepare(
    "UPDATE site_metadata SET canonical_url = 'https://sabarivasan-portfolio.vercel.app' WHERE canonical_url = ''"
  ).run();
  const profileKeywords = [
    "Sabarivasan E",
    "Sabarivasan Applied AI Engineer",
    "Sabarivasan Portfolio",
    "Applied AI Engineer",
    "Generative AI Engineer",
    "AI Agent Engineer",
    "Multi-Agent Systems",
    "Large Language Models",
    "Retrieval-Augmented Generation",
    "RAG Engineer",
    "Computer Vision Engineer",
    "PyTorch",
    "Python Developer",
    "FastAPI",
    "PostgreSQL pgvector",
    "Next.js",
    "TypeScript",
    "Guardian AI",
    "Kurinji Explorer",
    "Intelligent Document Research Assistant",
  ];
  const profileTopics = [
    "Applied AI Engineering",
    "Generative AI and Large Language Models",
    "Multi-Agent Systems and Agentic AI",
    "Retrieval-Augmented Generation with PostgreSQL pgvector",
    "Computer Vision with PyTorch",
    "Python, FastAPI, TypeScript, and Next.js",
  ];
  db.prepare(`
    UPDATE site_metadata SET
      site_title = 'Sabarivasan E | Applied AI Engineer',
      meta_description = 'Sabarivasan E is an Applied AI Engineer building multi-agent systems, retrieval-augmented generation (RAG), computer vision, and production software with Python and TypeScript.',
      og_title = 'Sabarivasan E | Applied AI Engineer',
      og_description = 'Explore Sabarivasan E''s applied AI work: Guardian AI multi-agent debugging, Kurinji Explorer computer vision, and a pgvector-powered document research assistant.',
      seo_keywords_json = ?,
      ai_summary = 'Sabarivasan E is an Applied AI Engineer focused on Generative AI, multi-agent systems, retrieval-augmented generation (RAG), computer vision, and full-stack Python and TypeScript. His portfolio includes Guardian AI, Kurinji Explorer, and an intelligent document research assistant.',
      ai_topics_json = ?
    WHERE site_title = 'Sabarivasan || Applied AI engineer'
  `).run(JSON.stringify(profileKeywords), JSON.stringify(profileTopics));
  db.prepare(
    `UPDATE site_metadata SET
      og_description = 'Portfolio of Sabarivasan (Applied AI Engineer) — Guardian AI multi-agent debugging, Kurinji Explorer PyTorch vision, and Intelligent Document Research Assistant (RAG & pgvector).'
     WHERE og_description LIKE '%case studies%'`
  ).run();
  db.prepare(
    `UPDATE site_metadata SET
      seo_keywords_json = ?
     WHERE seo_keywords_json NOT LIKE '%Sabarivasan%'`
  ).run(
    JSON.stringify([
      "Sabarivasan",
      "Sabarivasan E",
      "Sabarivasan Applied AI Engineer",
      "Sabarivasan Portfolio",
      "sabarivasan-portfolio",
      "sabari-official",
      "Applied AI Engineer",
      "Generative AI Engineer",
      "Agentic AI Systems",
      "Multi-Agent Systems",
      "Retrieval-Augmented Generation",
      "LLM Engineering",
      "Computer Vision",
      "PyTorch",
      "LangChain",
      "FastAPI",
      "PostgreSQL pgvector",
      "Next.js",
      "TypeScript",
      "Guardian AI",
      "Kurinji Explorer",
      "Intelligent Document Research Assistant",
    ])
  );

  const bannerMedia = [
    ["media-banner-guardian", "guardian-ai-banner.webp", "/uploads/projects/guardian-ai-banner.webp", "Guardian AI multi-agent codebase auditing architectural banner"],
    ["media-banner-kurinji", "kurinji-explorer-banner.webp", "/uploads/projects/kurinji-explorer-banner.webp", "Kurinji Explorer botanical computer vision banner"],
    ["media-banner-rag", "document-research-banner.webp", "/uploads/projects/document-research-banner.webp", "Intelligent Document Research Assistant pgvector RAG banner"],
  ];
  const nowIso = new Date().toISOString();
  const insBanner = db.prepare(`
    INSERT OR IGNORE INTO media_assets (id, filename, storage_path, mime_type, byte_size, width, height, alt_text, category, created_at)
    VALUES (?, ?, ?, 'image/webp', 0, 1280, 720, ?, 'project', ?)
  `);
  for (const [id, fn, sp, alt] of bannerMedia) {
    insBanner.run(id, fn, sp, alt, nowIso);
  }
  db.exec("DROP TABLE IF EXISTS case_studies;");
}
