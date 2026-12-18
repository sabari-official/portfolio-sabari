# SYSTEM ARCHITECTURE

## 1. Architectural Principle: Strict Content vs. Design Separation

```
+-------------------------------------------------------------------+
|                   PUBLIC PORTFOLIO LAYER                          |
|  Developer-Controlled Design System, Shaders, GSAP Motion, Routes |
|  (Reads published snapshots only; zero CMS layout/style editing)  |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|               STRUCTURED CONTENT & VALIDATION LAYER               |
|  Zod Schemas · Normalized SQLite (portfolio.db) · Version Snapshots|
+---------------------------------+---------------------------------+
                                  ^
                                  |
+---------------------------------+---------------------------------+
|            PRIVATE CONTENT-ONLY CMS & LIVE STUDIO                 |
|  Discreet Entry · Scrypt Auth · HTTP-Only Session · Rate Limiter  |
|  Drafts · Autosave · Version History · Local Tech-Logo Cache      |
+-------------------------------------------------------------------+
```

## 2. Public vs. Private Responsibilities

- **Developer Source Code (`src/components/portfolio/`, `src/styles/`, `src/lib/motion/`)**:
  - Owns all colors, typography, grids, breakpoints, GSAP ScrollTrigger timelines, WebGL crimson rim shader, photo placement, and semantic page templates.
- **Private CMS (`/studio`, `/api/cms/*`)**:
  - Edits only structured records: Profile, About chapters, Experience, Education, Achievements, Skills (plus automatic logo lookup/upload), Projects (overview + GitHub/Live URLs + galleries), Case Studies (structured typed blocks), Lab tracks, Media assets, Contact/Social metadata, and Navigation labels/visibility/ordering.
  - Strictly rejects raw HTML, CSS, or `<script>` injection via Zod schemas and typed React component rendering.

## 3. Data & Publishing Lifecycle

1. **Draft & Live Dual Storage**:
   - Editable records carry `status` (`draft` | `published`), `draft_payload` (or live editing state), and `published_payload` (or published snapshot table `published_snapshot` + `content_versions` history).
   - Public routes (`/`, `/about`, `/skills`, `/projects`, `/case-studies`, `/contact`) read **only published content** (cached via Next.js route revalidation on publish).
   - Inside `/studio`, the **Live Preview Studio** renders the **exact same React portfolio components** fed either the active **Draft** state or the **Published** state, across Desktop (`1440px`), Tablet (`820px`), and Mobile (`390px`) frames, with side-by-side Draft vs. Published diff/comparison!
2. **Version History & Restore**:
   - Every save/publish writes an immutable snapshot into `content_versions` (`entity_type`, `entity_id`, `version_number`, `snapshot_json`, `action`, `created_at`). Any previous version can be restored to draft or published in one click.

## 4. Automatic Technology-Logo Pipeline

1. Admin enters skill name (e.g., `LangChain`, `pgvector`, `Next.js`, `FastAPI`).
2. `POST /api/cms/skills/logo-lookup` normalizes the name, checks curated aliases (`src/lib/tech-logos/aliases.ts`), and queries **Simple Icons** (`cdn.simpleicons.org/<slug>`) and **Devicon** (`cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/<slug>/<slug>-original.svg`) **once on the server**.
3. Validated SVG content (stripped of `<script>` / `on*` event attributes) is previewed in the CMS.
4. Upon confirmation, the SVG is cached locally in `public/uploads/tech-logos/<slug>.svg` and linked via `skills.logo_url` — ensuring **zero external API calls on public portfolio page visits**.

## 5. Discreet CMS Entry & Authentication Flow

1. **Entry Mechanisms** (zero visible admin link in public UI):
   - **Desktop & Mobile Gesture**: Long-pressing (`850ms`) or 5-rapid-taps within `2.5s` on the subtle footer aperture mark (`◎`) navigates cleanly to `/studio/login`.
   - **Desktop Keyboard Sequence**: `Alt + Shift + S` anywhere outside form fields routes to `/studio/login`.
2. **Authentication & Enforcement**:
   - Credentials stored hashed with Node `crypto.scryptSync` + per-user random salt (`timingSafeEqual` verification).
   - Successful login creates a random 256-bit session token stored hashed in `admin_sessions` and sent as an `HttpOnly`, `SameSite=Lax`, `Path=/` cookie.
   - Next.js `middleware.ts` + per-route server guards enforce valid non-expired DB sessions on every `/studio/*` (except `/studio/login`) and `/api/cms/*` endpoint.
   - Public contact form (`/api/contact`) and login (`/api/auth/login`) are protected by sliding-window rate limits and Zod validation.
