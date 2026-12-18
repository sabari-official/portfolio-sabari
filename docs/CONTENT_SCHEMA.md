# CONTENT SCHEMA & DATA MODELS

Every public section renders from typed relational models stored in SQLite (`data/portfolio.db`) and validated via Zod (`src/lib/validation/schemas.ts`).

## 1. Core Tables

- **`profile`**: `id`, `name`, `tagline`, `intro_lead`, `about_headline`, `about_paragraphs` (JSON array), `philosophy`, `interests` (JSON array), `goals`, `hero_photo_id`, `about_photo_id`, `skills_photo_id`, `projects_photo_id`, `case_study_photo_id`, `lab_photo_id`, `contact_photo_id`, `status` (`draft`|`published`), `updated_at`.
- **`experiences`**: `id`, `role`, `organization`, `location`, `period`, `description`, `highlights` (JSON array), `display_order`, `is_visible`, `status`, `updated_at`.
- **`education`**: `id`, `degree`, `institution`, `location`, `period`, `details`, `display_order`, `is_visible`, `status`.
- **`achievements`**: `id`, `title`, `issuer`, `year`, `description`, `display_order`, `is_visible`, `status`.
- **`skills`**: `id`, `name`, `normalized_slug`, `category` (`AI & Machine Learning` | `Programming` | `Frontend Development` | `Backend Development` | `AI Frameworks & Libraries` | `Databases` | `Cloud & DevOps` | `Developer Tools` | `Other`), `description`, `logo_url`, `logo_source` (`simpleicons`|`devicon`|`upload`|`fallback`), `is_featured`, `is_visible`, `display_order`, `status`.
- **`projects`**: `id`, `slug`, `index_label`, `title`, `subtitle`, `short_description`, `problem_statement`, `proposed_solution`, `features` (JSON array), `technologies` (JSON array), `architecture_summary`, `implementation_details`, `cover_media_id`, `gallery_media_ids` (JSON array), `video_url`, `github_url`, `live_url`, `project_status` (`Live`|`In Development`|`Research`|`Archived`), `personal_contribution`, `challenges` (JSON array), `learnings` (JSON array), `timeline`, `linked_case_study_slug`, `is_featured`, `is_visible`, `display_order`, `status`, `updated_at`.
- **`case_studies`**: `id`, `slug`, `index_label`, `title`, `subtitle`, `project_slug`, `summary`, `technical_areas` (JSON array), `challenge`, `approach`, `engineering_focus` (JSON array), `sections` (JSON array of typed **CaseStudyBlock** objects), `results`, `limitations`, `future_improvements`, `cover_media_id`, `is_featured`, `is_visible`, `display_order`, `status`, `updated_at`.
- **`lab_notes`**: `id`, `title`, `slug`, `focus_area`, `summary`, `topics` (JSON array), `display_order`, `is_visible`, `status`.
- **`media_assets`**: `id`, `filename`, `storage_path`, `mime_type`, `byte_size`, `width`, `height`, `alt_text`, `category` (`portrait`|`project`|`case-study`|`tech-logo`|`general`), `created_at`. *(Deletion is blocked server-side whenever referenced by any project, case study, or profile slot.)*
- **`contact_settings`**: `id`, `headline`, `subheadline`, `email`, `location_label`, `github_url`, `linkedin_url`, `other_links` (JSON array `{label, url}`), `form_enabled`, `availability_note`, `status`.
- **`navigation_items`**: `id`, `label`, `href`, `display_order`, `is_visible`. *(Controls label, visibility, and order only; routes & styling remain developer-locked.)*
- **`site_metadata`**: `id`, `site_title`, `meta_description`, `og_title`, `og_description`, `intro_enabled`.
- **`content_versions`**: `id`, `entity_type`, `entity_id`, `version_number`, `action` (`save_draft`|`publish`|`restore`), `snapshot_json`, `created_at`.
- **`contact_messages`**: `id`, `sender_name`, `sender_email`, `subject`, `message`, `ip_hash`, `created_at`, `is_read`.
- **`admin_users`** & **`admin_sessions`** & **`rate_limits`**: Server-only security & auth tables (never exposed in public APIs).

## 2. Typed CaseStudyBlock Union (Safe Rendering, Zero Raw HTML/CSS/JS)

```ts
export type CaseStudyBlock =
  | { id: string; type: "heading"; level: 2 | 3; text: string }
  | { id: string; type: "paragraph"; text: string }
  | { id: string; type: "bullet_list"; title?: string; items: string[] }
  | { id: string; type: "quote"; text: string; attribution?: string }
  | { id: string; type: "image"; mediaId: string; url: string; alt: string; caption?: string }
  | { id: string; type: "gallery"; items: Array<{ mediaId: string; url: string; alt: string; caption?: string }> }
  | { id: string; type: "video"; url: string; title: string }
  | { id: string; type: "diagram"; title: string; diagramType: "flow" | "layered" | "pipeline"; nodes: Array<{ id: string; label: string; detail?: string; layer?: string }>; edges: Array<{ from: string; to: string; label?: string }> }
  | { id: string; type: "code"; language: string; filename?: string; code: string }
  | { id: string; type: "table"; headers: string[]; rows: string[][] };
```
