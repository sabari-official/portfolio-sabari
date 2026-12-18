import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { emitPortfolioPublished } from "@/lib/events/publish-bus";
import { requireCmsAuth, revalidatePublicPortfolio } from "@/lib/auth/guard";
import { writeStaticSnapshotFile } from "@/lib/data/export-snapshot";
import { isStudioDisabled } from "@/lib/data/public-snapshot";
import { getDb } from "@/lib/db";
import {
  getPortfolioSnapshot,
  listContentVersions,
  listMediaAssets,
  publishAllDraftToLive,
  recordContentVersion,
} from "@/lib/db/queries";
import type { PortfolioSnapshot } from "@/lib/types";

const execFileAsync = promisify(execFile);

export async function GET(req: NextRequest) {
  const auth = requireCmsAuth(req);
  if (auth.error) return auth.error;

  const db = getDb();
  const draft = getPortfolioSnapshot("draft");
  const published = getPortfolioSnapshot("published");
  const media = listMediaAssets();
  const versions = listContentVersions(50);
  const messages = db
    .prepare("SELECT id, sender_name, sender_email, subject, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 50")
    .all();

  return NextResponse.json({ draft, published, media, versions, messages });
}

export async function POST(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  let body: { action?: string; versionId?: string; messageId?: string; deployToVercel?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const db = getDb();

  if (body.action === "publish_all") {
    publishAllDraftToLive();
    const publishedSnap = getPortfolioSnapshot("published");
    writeStaticSnapshotFile(publishedSnap);
    revalidatePublicPortfolio();
    emitPortfolioPublished();

    let gitPushStatus: "disabled" | "pushed" | "skipped" | "error" = "disabled";
    let gitError: string | undefined;
    let deployHookTriggered = false;

    const shouldPushRemote =
      body.deployToVercel === true &&
      !isStudioDisabled() &&
      process.env.ENABLE_AUTO_GIT_PUSH === "true" &&
      process.env.DISABLE_AUTO_GIT_PUSH !== "true";

    if (shouldPushRemote) {
      const gitEnv = { ...process.env, GIT_TERMINAL_PROMPT: "0" };
      try {
        await execFileAsync(
          "git",
          ["add", "--all", "--", "src/data/portfolio.ts", "public/uploads"],
          { cwd: process.cwd(), env: gitEnv, timeout: 10000 }
        );
        const { stdout: statusOut } = await execFileAsync(
          "git",
          ["status", "--porcelain", "--", "src/data/portfolio.ts", "public/uploads"],
          { cwd: process.cwd(), env: gitEnv, timeout: 8000 }
        );
        if (statusOut.trim().length > 0) {
          await execFileAsync("git", ["commit", "-m", "chore(cms): publish portfolio"], {
            cwd: process.cwd(),
            env: gitEnv,
            timeout: 12000,
          });
          await execFileAsync("git", ["push", "origin", "HEAD:main"], {
            cwd: process.cwd(),
            env: gitEnv,
            timeout: 30000,
          });
          gitPushStatus = "pushed";
        } else {
          // Push any pending unpushed local publish commits if ahead of origin/main
          const { stdout: aheadOut } = await execFileAsync(
            "git",
            ["rev-list", "--count", "origin/main..HEAD"],
            { cwd: process.cwd(), env: gitEnv, timeout: 8000 }
          ).catch(() => ({ stdout: "0" }));
          if (Number(aheadOut.trim()) > 0) {
            await execFileAsync("git", ["push", "origin", "HEAD:main"], {
              cwd: process.cwd(),
              env: gitEnv,
              timeout: 30000,
            });
            gitPushStatus = "pushed";
          } else {
            gitPushStatus = "skipped";
          }
        }

        const hookUrl = process.env.VERCEL_DEPLOY_HOOK_URL?.trim();
        if (hookUrl && /^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\//i.test(hookUrl)) {
          const hookRes = await fetch(hookUrl, {
            method: "POST",
            signal: AbortSignal.timeout(8000),
          }).catch(() => null);
          deployHookTriggered = Boolean(hookRes?.ok);
        }
      } catch (err) {
        gitPushStatus = "error";
        gitError = err instanceof Error ? err.message.slice(0, 180) : "Git push failed";
      }
    }

    return NextResponse.json({
      ok: true,
      exportedSnapshot: true,
      gitPushStatus,
      gitError,
      deployHookTriggered,
      publishedAt: new Date().toISOString(),
    });
  }

  if (body.action === "mark_message_read" && body.messageId) {
    db.prepare("UPDATE contact_messages SET is_read = 1 WHERE id = ?").run(body.messageId);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "restore_version" && body.versionId) {
    const ver = db
      .prepare("SELECT * FROM content_versions WHERE id = ?")
      .get(body.versionId) as { entity_type: string; snapshot_json: string } | undefined;
    if (!ver) {
      return NextResponse.json({ error: "Version not found" }, { status: 404 });
    }
    if (ver.entity_type !== "portfolio") {
      return NextResponse.json(
        { error: "Only full portfolio snapshots can be restored here." },
        { status: 400 }
      );
    }

    const snap = JSON.parse(ver.snapshot_json) as PortfolioSnapshot;
    const now = new Date().toISOString();

    const tx = db.transaction(() => {
      db.prepare(`
        UPDATE profile SET
          name = ?, role_title = ?, tagline = ?, intro_lead = ?, about_headline = ?,
          about_paragraphs_json = ?, philosophy = ?, interests_json = ?, goals = ?, resume_url = ?,
          hero_photo_path = ?, intro_photo_path = ?, about_photo_path = ?, skills_photo_path = ?,
          projects_photo_path = ?, lab_photo_path = ?, contact_photo_path = ?,
          updated_at = ?
        WHERE status = 'draft'
      `).run(
        snap.profile.name,
        snap.profile.roleTitle,
        snap.profile.tagline,
        snap.profile.introLead,
        snap.profile.aboutHeadline,
        JSON.stringify(snap.profile.aboutParagraphs),
        snap.profile.philosophy,
        JSON.stringify(snap.profile.interests),
        snap.profile.goals,
        snap.profile.resumeUrl || "",
        snap.profile.heroPhotoPath,
        snap.profile.introPhotoPath,
        snap.profile.aboutPhotoPath,
        snap.profile.skillsPhotoPath,
        snap.profile.projectsPhotoPath,
        snap.profile.labPhotoPath,
        snap.profile.contactPhotoPath,
        now
      );

      db.prepare("DELETE FROM skills WHERE status = 'draft'").run();
      const insSkill = db.prepare(`
        INSERT INTO skills (id, status, name, normalized_slug, category, description, logo_url, logo_source, is_featured, is_visible, display_order, updated_at)
        VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const s of snap.skills) {
        insSkill.run(
          `${s.id.replace(/-published$/, "")}`.endsWith("-draft") ? s.id : `${s.id}-draft`,
          s.name,
          s.normalizedSlug,
          s.category,
          s.description,
          s.logoUrl,
          s.logoSource,
          s.isFeatured ? 1 : 0,
          s.isVisible ? 1 : 0,
          s.displayOrder,
          now
        );
      }

      db.prepare("DELETE FROM projects WHERE status = 'draft'").run();
      const insProj = db.prepare(`
        INSERT INTO projects (
          id, status, slug, index_label, category, title, subtitle, short_description,
          problem_statement, proposed_solution, features_json, key_areas_json,
          technologies_json, architecture_summary, implementation_details,
          cover_image_url, gallery_image_urls_json, video_url, github_url, live_url,
          project_status, personal_contribution, challenges_json, learnings_json,
          timeline, is_featured, is_visible, display_order, updated_at
        ) VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const p of snap.projects) {
        insProj.run(
          `${p.id.replace(/-published$/, "")}`.endsWith("-draft") ? p.id : `${p.id}-draft`,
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
    });

    tx();
    recordContentVersion("portfolio", "full-snapshot", "restore", snap);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
