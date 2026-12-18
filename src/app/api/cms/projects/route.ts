import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireCmsAuth } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { getPortfolioSnapshot, recordContentVersion } from "@/lib/db/queries";
import { projectSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = getDb();
  const p = parsed.data;
  const id = p.id || `proj-${p.slug}-${crypto.randomUUID().slice(0, 6)}-draft`;
  const now = new Date().toISOString();

  if (p.isFeatured) {
    const { cnt } = db
      .prepare("SELECT COUNT(*) as cnt FROM projects WHERE status = 'draft' AND is_featured = 1 AND id != ?")
      .get(id) as { cnt: number };
    if (cnt >= 4) {
      return NextResponse.json(
        { error: "Main page allows at most 4 selected projects. Unselect another project first." },
        { status: 400 }
      );
    }
  }

  try {
    db.prepare(`
      INSERT INTO projects (
        id, status, slug, index_label, category, title, subtitle, short_description,
        problem_statement, proposed_solution, features_json, key_areas_json,
        technologies_json, architecture_summary, implementation_details,
        cover_image_url, gallery_image_urls_json, video_url, github_url, live_url,
        project_status, personal_contribution, challenges_json, learnings_json,
        timeline, is_featured, is_visible, display_order, updated_at
      ) VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        slug=excluded.slug, index_label=excluded.index_label, category=excluded.category, title=excluded.title,
        subtitle=excluded.subtitle, short_description=excluded.short_description,
        problem_statement=excluded.problem_statement, proposed_solution=excluded.proposed_solution,
        features_json=excluded.features_json, key_areas_json=excluded.key_areas_json,
        technologies_json=excluded.technologies_json, architecture_summary=excluded.architecture_summary,
        implementation_details=excluded.implementation_details, cover_image_url=excluded.cover_image_url,
        gallery_image_urls_json=excluded.gallery_image_urls_json, video_url=excluded.video_url,
        github_url=excluded.github_url, live_url=excluded.live_url, project_status=excluded.project_status,
        personal_contribution=excluded.personal_contribution, challenges_json=excluded.challenges_json,
        learnings_json=excluded.learnings_json, timeline=excluded.timeline,
        is_featured=excluded.is_featured,
        is_visible=excluded.is_visible, display_order=excluded.display_order, updated_at=excluded.updated_at
    `).run(
      id,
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
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database save error" },
      { status: 409 }
    );
  }

  recordContentVersion("portfolio", "full-snapshot", "save_draft", getPortfolioSnapshot("draft"));
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = (await req.json()) as { id?: string; isFeatured?: boolean };
  if (!body.id || typeof body.isFeatured !== "boolean") {
    return NextResponse.json({ error: "Invalid toggle payload" }, { status: 400 });
  }

  const db = getDb();
  if (body.isFeatured) {
    const { cnt } = db
      .prepare("SELECT COUNT(*) as cnt FROM projects WHERE status = 'draft' AND is_featured = 1 AND id != ?")
      .get(body.id) as { cnt: number };
    if (cnt >= 4) {
      return NextResponse.json(
        { error: "Main page allows at most 4 selected projects. Unselect one first." },
        { status: 400 }
      );
    }
  }

  db.prepare("UPDATE projects SET is_featured = ?, updated_at = ? WHERE id = ? AND status = 'draft'").run(
    body.isFeatured ? 1 : 0,
    new Date().toISOString(),
    body.id
  );
  recordContentVersion("portfolio", "full-snapshot", "save_draft", getPortfolioSnapshot("draft"));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM projects WHERE id = ? AND status = 'draft'").run(id);
  recordContentVersion("portfolio", "full-snapshot", "save_draft", getPortfolioSnapshot("draft"));
  return NextResponse.json({ ok: true });
}
