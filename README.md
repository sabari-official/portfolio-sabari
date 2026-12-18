# Sabarivasan — Portfolio & Private Content Studio

Immersive, photography-led personal portfolio and private content-only CMS engineered with Next.js 15, TypeScript, Tailwind CSS, GSAP, Three.js, and SQLite.

## Quick Start

1. Copy `.env.example` to `.env.local` and set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.
2. Install dependencies and start the development or production server:

```bash
npm install
npm run typecheck
npm run build
npm run start
```

## Project Structure

```text
src/
├── middleware.ts                    # Auth guard & security headers
├── app/
│   ├── (public)/                    # Public single-scroll showcase & archive/detail routes
│   ├── studio/                      # Private content-only CMS (/studio, /studio/login, /studio/preview)
│   └── api/                         # Auth, public snapshot/SSE events, and protected CMS CRUD APIs
├── components/
│   ├── portfolio/
│   │   ├── layout/                  # SiteHeader, SiteFooter, MobileBottomDock, LivePortfolioShell
│   │   ├── motion/                  # AnimatedIntroGate, PortraitStage, StudioAtmosphereCanvas
│   │   ├── shared/                  # TechLogoBadge, CaseStudyBlockRenderer
│   │   ├── sections/                # Modular Hero, About, Experience, Skills, Projects, Contact & Modal
│   │   └── views/                   # SingleScrollPortfolio, ProjectsView, ProjectDetailView, CaseStudyDetailView
│   └── cms/
│       ├── StudioWorkspace.tsx      # 3-zone Studio UI
│       ├── preview/                 # LivePreviewPane (Desktop/Tablet/Mobile 1:1 iframe)
│       └── editors/                 # ProjectsManager, CaseStudiesManager, SkillsManager, MediaLibraryManager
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
