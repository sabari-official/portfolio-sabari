# Sabarivasan — Portfolio & Private Content Studio

Photography-led applied AI portfolio and private content studio built with Next.js 15, TypeScript, Tailwind CSS, GSAP, Three.js, and SQLite.

## Quick Start

1. Copy `.env.example` to `.env.local` and set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` for the local studio.
2. Install dependencies and start the public site or private studio:

```bash
npm install
npm run dev       # Public portfolio; prefers port 3000
npm run studio    # Local CMS; prefers port 4000
```

For a production preview, run `npm run build` and then `npm run start`. The main site prefers port 3000; Studio prefers port 4000. Each launcher moves to the next available port if its preferred port is occupied.

## Project Structure

```text
src/
├── middleware.ts                    # Auth guard & security headers
├── app/
│   ├── (public)/                    # Home, crawlable profile, project archive and detail routes
│   ├── studio/                      # Private content-only CMS (/studio, /studio/login, /studio/preview)
│   └── api/                         # Auth, public snapshot/SSE events, and protected CMS CRUD APIs
├── components/
│   ├── portfolio/
│   │   ├── layout/                  # SiteHeader, SiteFooter, MobileBottomDock, LivePortfolioShell
│   │   ├── motion/                  # AnimatedIntroGate, PortraitStage, StudioAtmosphereCanvas
│   │   ├── shared/                  # TechLogoBadge, project banner previews
│   │   ├── sections/                # Modular Hero, About, Experience, Skills, Projects, Contact & Modal
│   │   └── views/                   # SingleScrollPortfolio, ProjectsView, ProjectDetailView
│   └── cms/
│       ├── StudioWorkspace.tsx      # 3-zone Studio UI
│       ├── preview/                 # LivePreviewPane (Desktop/Tablet/Mobile 1:1 iframe)
│       └── editors/                 # ProjectsManager, SkillsManager, MediaLibraryManager
└── lib/                             # Auth/crypto, SQLite DB & queries, publish bus, tech-logo fetcher, Zod schemas
```

## Documentation Index

- [docs/DESIGN_RESEARCH.md](docs/DESIGN_RESEARCH.md) — Live inspection of reference portfolios and ordering rationale
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — Color palette, typography, photographic choreography, and motion rules
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Public vs. private CMS boundaries, auth, and logo caching
- [docs/TECH_STACK.md](docs/TECH_STACK.md) — Stack choices and rationale
- [docs/CONTENT_SCHEMA.md](docs/CONTENT_SCHEMA.md) — SQLite relational models and Zod schemas
- [docs/CMS_DOCUMENTATION.md](docs/CMS_DOCUMENTATION.md) — Content management & Live Preview Studio workflow
- [docs/SECURITY.md](docs/SECURITY.md) — Threat model, rate limiting, CSRF, and upload sanitization
- [docs/PERFORMANCE.md](docs/PERFORMANCE.md) — Bundle sizes, WebGL budgeting, and WebP asset optimization
- [docs/TESTING.md](docs/TESTING.md) — Automated unit, E2E, responsive, and security test results
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Production deployment instructions

The project archive is available at `/projects`; each project has a dedicated `/projects/[slug]` detail page, and `/about` is a crawlable profile page. The home hero uses a fixed statement about bridging raw AI capabilities and dependable user products, followed by its core engineering areas.
