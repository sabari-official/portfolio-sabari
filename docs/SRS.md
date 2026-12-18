# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

## 1. Functional Requirements
- **FR-01 Public Rendering**: Public routes render published content from SQLite (`data/portfolio.db`) through fixed developer-owned React components. Drafts never appear on public pages.
- **FR-02 Dual-Mode Projects & Case Studies**: `/projects` provides an accessible tab/mode switch between **Projects** (supporting optional `githubUrl` and optional `liveUrl` — rendering whichever is configured, or both) and **Case Studies** (linking directly to `/case-studies/[slug]`, plus cross-linking from each project detail page).
- **FR-03 Automatic Tech Logo Retrieval**: `POST /api/cms/skills/logo-lookup` normalizes skill names, resolves aliases, fetches genuine SVGs from Simple Icons or Devicon server-side, sanitizes SVG markup, previews it in CMS, and saves locally under `public/uploads/tech-logos/`. Public visits incur zero external logo API requests.
- **FR-04 Media Asset Integrity**: `DELETE /api/cms/media/[id]` verifies zero active references across `profile`, `projects`, and `case_studies` before deleting an asset, returning `409 Conflict` with usage details if referenced.
- **FR-05 Versioning & Live Preview**: Saving a draft or publishing creates a `content_versions` record. The Live Preview Studio renders actual public components with live draft state across `1440px` (Desktop), `820px` (Tablet), and `390px` (Mobile), and supports Draft vs. Published comparison and one-click version restore.
- **FR-06 Contact Form**: `POST /api/contact` validates fields via Zod, enforces rate limits, stores submissions in `contact_messages`, and returns structured field-level errors or confirmation.

## 2. Non-Functional Requirements
- **NFR-01 Security**: Server-side `scryptSync` password verification, `HttpOnly` signed/DB-backed session cookies, sliding-window rate limits on `/api/auth/login` and `/api/contact`, Origin/Referer CSRF validation on state-changing routes, strict Zod validation, MIME + magic-byte upload inspection, zero raw HTML/CSS/JS injection.
- **NFR-02 Performance**: Self-hosted subsetted `.woff2` fonts, alpha-matted `.webp` portraits sized appropriately, hero image eager-loaded (`fetchpriority="high"`), dynamic import for Three.js WebGL stage with `IntersectionObserver` pause, and zero external API calls on public page views.
- **NFR-03 Accessibility**: WCAG 2.2 AA contrast (`>= 4.5:1` normal text, `>= 3.0:1` large/non-text), keyboard navigation (`Tab`, `Enter`/`Space`, `Escape`), visible `:focus-visible` ring, `44x44px` minimum touch targets, semantic landmarks, and `prefers-reduced-motion` support.
- **NFR-04 Responsiveness**: Zero horizontal overflow from `320px` to `1920px+`, fluid typography, adaptive grids, and mobile-optimized motion.
