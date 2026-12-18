import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireCmsAuth } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { getPortfolioSnapshot, recordContentVersion } from "@/lib/db/queries";
import {
  achievementSchema,
  educationSchema,
  experienceSchema,
  profileSchema,
} from "@/lib/validation/schemas";

export async function PUT(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = getDb();
  const p = parsed.data;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE profile SET
      name = ?, role_title = ?, tagline = ?, intro_lead = ?, about_headline = ?,
      about_paragraphs_json = ?, philosophy = ?, interests_json = ?, goals = ?, resume_url = ?,
      hero_photo_path = ?, intro_photo_path = ?, about_photo_path = ?, skills_photo_path = ?,
      projects_photo_path = ?, lab_photo_path = ?, contact_photo_path = ?,
      updated_at = ?
    WHERE status = 'draft'
  `).run(
    p.name,
    p.roleTitle,
    p.tagline,
    p.introLead,
    p.aboutHeadline,
    JSON.stringify(p.aboutParagraphs),
    p.philosophy,
    JSON.stringify(p.interests),
    p.goals,
    p.resumeUrl,
    p.heroPhotoPath,
    p.introPhotoPath,
    p.aboutPhotoPath,
    p.skillsPhotoPath,
    p.projectsPhotoPath,
    p.labPhotoPath,
    p.contactPhotoPath,
    now
  );

  recordContentVersion("portfolio", "full-snapshot", "save_draft", getPortfolioSnapshot("draft"));
  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = (await req.json()) as { kind?: string; item?: unknown };
  const db = getDb();
  const now = new Date().toISOString();

  if (body.kind === "experience") {
    const parsed = experienceSchema.safeParse(body.item);
    if (!parsed.success) return NextResponse.json({ error: "Invalid experience" }, { status: 400 });
    const d = parsed.data;
    const id = d.id || `exp-${crypto.randomUUID().slice(0, 8)}-draft`;
    db.prepare(`
      INSERT INTO experiences (id, status, role, organization, location, period, description, highlights_json, display_order, is_visible, updated_at)
      VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        role=excluded.role, organization=excluded.organization, location=excluded.location,
        period=excluded.period, description=excluded.description, highlights_json=excluded.highlights_json,
        display_order=excluded.display_order, is_visible=excluded.is_visible, updated_at=excluded.updated_at
    `).run(id, d.role, d.organization, d.location, d.period, d.description, JSON.stringify(d.highlights), d.displayOrder, d.isVisible ? 1 : 0, now);
    return NextResponse.json({ ok: true, id });
  }

  if (body.kind === "education") {
    const parsed = educationSchema.safeParse(body.item);
    if (!parsed.success) return NextResponse.json({ error: "Invalid education" }, { status: 400 });
    const d = parsed.data;
    const id = d.id || `edu-${crypto.randomUUID().slice(0, 8)}-draft`;
    db.prepare(`
      INSERT INTO education (id, status, degree, institution, location, period, details, display_order, is_visible, updated_at)
      VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        degree=excluded.degree, institution=excluded.institution, location=excluded.location,
        period=excluded.period, details=excluded.details, display_order=excluded.display_order,
        is_visible=excluded.is_visible, updated_at=excluded.updated_at
    `).run(id, d.degree, d.institution, d.location, d.period, d.details, d.displayOrder, d.isVisible ? 1 : 0, now);
    return NextResponse.json({ ok: true, id });
  }

  if (body.kind === "achievement") {
    const parsed = achievementSchema.safeParse(body.item);
    if (!parsed.success) return NextResponse.json({ error: "Invalid achievement" }, { status: 400 });
    const d = parsed.data;
    const id = d.id || `ach-${crypto.randomUUID().slice(0, 8)}-draft`;
    db.prepare(`
      INSERT INTO achievements (id, status, title, issuer, year, description, display_order, is_visible, updated_at)
      VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title=excluded.title, issuer=excluded.issuer, year=excluded.year,
        description=excluded.description, display_order=excluded.display_order,
        is_visible=excluded.is_visible, updated_at=excluded.updated_at
    `).run(id, d.title, d.issuer, d.year, d.description, d.displayOrder, d.isVisible ? 1 : 0, now);
    return NextResponse.json({ ok: true, id });
  }

  return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const kind = req.nextUrl.searchParams.get("kind");
  const id = req.nextUrl.searchParams.get("id");
  if (!id || !kind) return NextResponse.json({ error: "Missing kind or id" }, { status: 400 });

  const db = getDb();
  const tableMap: Record<string, string> = {
    experience: "experiences",
    education: "education",
    achievement: "achievements",
  };
  const table = tableMap[kind];
  if (!table) return NextResponse.json({ error: "Invalid kind" }, { status: 400 });

  db.prepare(`DELETE FROM ${table} WHERE id = ? AND status = 'draft'`).run(id);
  return NextResponse.json({ ok: true });
}
