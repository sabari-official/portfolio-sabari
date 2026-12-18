import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireCmsAuth } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { normalizeSkillName } from "@/lib/tech-logos/aliases";
import { skillSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = skillSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = getDb();
  const s = parsed.data;
  const slug = s.normalizedSlug || normalizeSkillName(s.name);
  const existing = !s.id
    ? (db
        .prepare(
          "SELECT id FROM skills WHERE status = 'draft' AND normalized_slug = ? AND LOWER(category) = LOWER(?) LIMIT 1"
        )
        .get(slug, s.category.trim()) as { id: string } | undefined)
    : undefined;
  const id = s.id || existing?.id || `skill-${slug}-${crypto.randomUUID().slice(0, 6)}-draft`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO skills (id, status, name, normalized_slug, category, description, logo_url, logo_source, is_featured, is_visible, display_order, updated_at)
    VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, normalized_slug=excluded.normalized_slug, category=excluded.category,
      description=excluded.description, logo_url=excluded.logo_url, logo_source=excluded.logo_source,
      is_featured=excluded.is_featured, is_visible=excluded.is_visible,
      display_order=excluded.display_order, updated_at=excluded.updated_at
  `).run(
    id,
    s.name,
    slug,
    s.category.trim(),
    s.description,
    s.logoUrl,
    s.logoSource,
    s.isFeatured ? 1 : 0,
    s.isVisible ? 1 : 0,
    s.displayOrder,
    now
  );

  return NextResponse.json({ ok: true, id, normalizedSlug: slug });
}

export async function DELETE(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = getDb();
  const res = db.prepare("DELETE FROM skills WHERE id = ? AND status = 'draft'").run(id);
  return NextResponse.json({ ok: true, deleted: res.changes });
}
