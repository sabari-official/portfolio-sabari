import { NextRequest, NextResponse } from "next/server";
import { requireCmsAuth } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { getPortfolioSnapshot, recordContentVersion } from "@/lib/db/queries";
import {
  contactSettingsSchema,
  navigationUpdateSchema,
  siteMetadataSchema,
} from "@/lib/validation/schemas";

export async function PUT(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = (await req.json()) as {
    contact?: unknown;
    navigation?: unknown;
    metadataOnly?: unknown;
  };
  const db = getDb();
  const now = new Date().toISOString();

  if (body.contact) {
    const parsed = contactSettingsSchema.safeParse(body.contact);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid contact settings", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const c = parsed.data;
    db.prepare(`
      UPDATE contact_settings SET
        headline=?, subheadline=?, email=?, location_label=?,
        github_url=?, linkedin_url=?, other_links_json=?,
        availability_note=?, form_enabled=?, updated_at=?
      WHERE status='draft'
    `).run(
      c.headline,
      c.subheadline,
      c.email,
      c.locationLabel,
      c.githubUrl,
      c.linkedinUrl,
      JSON.stringify(c.otherLinks),
      c.availabilityNote,
      c.formEnabled ? 1 : 0,
      now
    );
  }

  if (body.metadataOnly) {
    const parsedMeta = siteMetadataSchema.safeParse(body.metadataOnly);
    if (!parsedMeta.success) {
      return NextResponse.json(
        { error: "Invalid site metadata", details: parsedMeta.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const m = parsedMeta.data;
    db.prepare(`
      UPDATE site_metadata SET
        site_title=?, meta_description=?, og_title=?, og_description=?,
        seo_keywords_json=?, ai_summary=?, ai_topics_json=?, canonical_url=?,
        intro_enabled=?, ai_pulse_mode=?, ai_pulse_interval_sec=?,
        ai_pulse_sources_json=?, ai_pulse_query=?, ai_pulse_custom_items_json=?,
        projects_kicker=?, projects_heading=?, projects_summary=?,
        skills_kicker=?, skills_heading=?, hero_image_scale=?,
        projects_image_scale=?, skills_image_scale=?, about_image_scale=?, contact_image_scale=?,
        section_image_scale=?
      WHERE status='draft'
    `).run(
      m.siteTitle,
      m.metaDescription,
      m.ogTitle,
      m.ogDescription,
      JSON.stringify(m.seoKeywords || []),
      m.aiSummary || "",
      JSON.stringify(m.aiTopics || []),
      m.canonicalUrl || "",
      m.introEnabled ? 1 : 0,
      m.aiPulseMode,
      m.aiPulseIntervalSec,
      JSON.stringify(m.aiPulseSources || ["motivation", "tagline"]),
      m.aiPulseQuery || "",
      JSON.stringify(m.aiPulseCustomItems),
      m.projectsKicker,
      m.projectsHeading,
      m.projectsSummary,
      m.skillsKicker,
      m.skillsHeading,
      m.heroImageScale,
      m.projectsImageScale,
      m.skillsImageScale,
      m.aboutImageScale,
      m.contactImageScale,
      m.sectionImageScale
    );
  }

  if (body.navigation) {
    const parsedNav = navigationUpdateSchema.safeParse(body.navigation);
    if (!parsedNav.success) {
      return NextResponse.json(
        { error: "Invalid navigation or metadata", details: parsedNav.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { items, metadata } = parsedNav.data;
    const tx = db.transaction(() => {
      db.prepare("DELETE FROM navigation_items WHERE status = 'draft'").run();
      const ins = db.prepare(
        "INSERT INTO navigation_items (id, status, label, href, display_order, is_visible) VALUES (?, 'draft', ?, ?, ?, ?)"
      );
      for (const n of items) {
        ins.run(n.id.endsWith("-draft") ? n.id : `${n.id}-draft`, n.label, n.href, n.displayOrder, n.isVisible ? 1 : 0);
      }
      db.prepare(`
        UPDATE site_metadata SET
          site_title=?, meta_description=?, og_title=?, og_description=?,
          seo_keywords_json=?, ai_summary=?, ai_topics_json=?, canonical_url=?,
          intro_enabled=?, ai_pulse_mode=?, ai_pulse_interval_sec=?,
          ai_pulse_sources_json=?, ai_pulse_query=?, ai_pulse_custom_items_json=?,
          projects_kicker=?, projects_heading=?, projects_summary=?,
          skills_kicker=?, skills_heading=?, hero_image_scale=?,
          projects_image_scale=?, skills_image_scale=?, about_image_scale=?, contact_image_scale=?,
          section_image_scale=?
        WHERE status='draft'
      `).run(
        metadata.siteTitle,
        metadata.metaDescription,
        metadata.ogTitle,
        metadata.ogDescription,
        JSON.stringify(metadata.seoKeywords || []),
        metadata.aiSummary || "",
        JSON.stringify(metadata.aiTopics || []),
        metadata.canonicalUrl || "",
        metadata.introEnabled ? 1 : 0,
        metadata.aiPulseMode,
        metadata.aiPulseIntervalSec,
        JSON.stringify(metadata.aiPulseSources || ["motivation", "tagline"]),
        metadata.aiPulseQuery || "",
        JSON.stringify(metadata.aiPulseCustomItems),
        metadata.projectsKicker,
        metadata.projectsHeading,
        metadata.projectsSummary,
        metadata.skillsKicker,
        metadata.skillsHeading,
        metadata.heroImageScale,
        metadata.projectsImageScale,
        metadata.skillsImageScale,
        metadata.aboutImageScale,
        metadata.contactImageScale,
        metadata.sectionImageScale
      );
    });
    tx();
  }

  recordContentVersion("portfolio", "full-snapshot", "save_draft", getPortfolioSnapshot("draft"));
  return NextResponse.json({ ok: true });
}
