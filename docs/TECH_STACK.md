# TECH STACK SPECIFICATION

| Layer | Choice | Version / Role | Justification |
|---|---|---|---|
| **Framework** | **Next.js (App Router)** | `15.x` + React `19.x` + TypeScript `5.x` | Unifies SSR/SEO public portfolio pages, dynamic detail routes, secure API route handlers, and the React-based Live Preview Studio in one maintainable repo. |
| **Styling** | **Tailwind CSS v4** + CSS Design Tokens | `@tailwindcss/postcss` | Rapid layout authoring anchored to strict `--bg-*`, `--ink-*`, `--accent-*` tokens in `globals.css`. |
| **Motion** | **GSAP + ScrollTrigger** | `gsap` `3.12+` | Industry-standard timeline choreography, scrubbed 2.5D photographic parallax, and `gsap.matchMedia()` mobile/reduced-motion control without scroll-jacking. |
| **WebGL / 2.5D Stage** | **Three.js** (`three`) | `0.170+` | Dynamically imported lightweight GLSL fragment shader for the hero crimson rim atmosphere, paused when off-screen, zero overhead on non-WebGL routes. |
| **Database** | **SQLite (`better-sqlite3`)** | Local relational DB (`data/portfolio.db`) | Zero-cost, zero-external-account, ACID relational storage with foreign-key asset protection, JSON-typed case study blocks, and version snapshots. |
| **Validation** | **Zod** | `3.x` | Strict runtime schema validation across CMS mutations, contact form submissions, file uploads, and API payloads. |
| **Auth & Security** | **Node `crypto` (`scryptSync` + HMAC-SHA256) + HTTP-only cookies** | Built-in Node 22 crypto | Zero third-party auth lock-in; verifiable server-side sessions, constant-time password verification, CSRF origin checks, and rate limiting. |
| **Icons & Tech Logos** | **Curated bespoke inline SVGs + Cached Simple Icons / Devicon SVGs** | Local SVG assets | Avoids uniform generic icon bloat; technology logos fetched server-side during CMS authoring and served locally from `public/uploads/tech-logos/`. |
| **Testing & QA** | **Vitest** + **Playwright** | Unit/API/Security + E2E/Responsive | Automated verification of auth, rate-limiting, Zod validation, CMS CRUD, asset protection, public routes, and mobile/desktop viewports. |
