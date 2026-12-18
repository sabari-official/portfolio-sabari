# CMS DOCUMENTATION (CONTENT-ONLY STUDIO)

## 1. Strict Responsibility Boundary
The Studio (`/studio`) manages **only content, media, visibility, ordering, drafts, and publishing**. It cannot edit colors, fonts, CSS, JavaScript, layouts, animations, shaders, or breakpoints. Those remain locked in developer source code (`src/app/globals.css`, `src/components/portfolio/`).

## 2. Discreet Private Access & Live Sync
- **Entry Mechanism**: Zero admin links appear on public pages. Access the studio via **`Alt + Shift + S`** (desktop keyboard sequence) or **5 rapid taps / 1.5s hold** on the `◎` aperture mark in the footer, or navigate directly to `/studio/login`.
- **Live Instant Sync**: Clicking **Launch & Publish Live** atomically promotes all Draft records to Published in SQLite, broadcasts an instant event via `BroadcastChannel` (`sabari-portfolio-sync`) and Server-Sent Events (`/api/portfolio/events`), and automatically updates open public portfolio tabs without needing a manual browser refresh.

## 3. Redesigned 3-Zone Studio Modules
The Studio uses a 3-zone workspace: left **01-09 Workflow Rail**, center **Contextual Content Editor**, and right **Exact 1:1 Responsive Live Preview** (`/studio/preview` rendered inside a true `1440px` Desktop / `820px` Tablet / `390px` Mobile iframe).

1. **01 Overview (`Summary & instant launch`)**: Live draft/published metrics and quick shortcuts.
2. **02 Identity & Resume (`Hero, short bio, PDF resume`)**: Name, role title, tagline, concise About paragraphs, philosophy quote, and PDF Resume upload/URL (drives the public Resume button and interactive resume modal).
3. **03 Experience (`Roles, education, honors`)**: Dedicated experience records, education entries, and achievements shown in the `#experience` chapter.
4. **04 Skills & Categories (`Custom categories + logos`)**: Create technologies under **any custom category** (or suggested defaults) with automatic SVG brand-logo lookup (`Simple Icons` / `Devicon` cached locally) or manual SVG/PNG upload.
5. **05 Projects & Studies (`Unified work + case studies`)**: Manage projects (GitHub/Live links, tech stack, architecture) and structured Case Study monographs (challenge, engineering focus, diagrams, code, tables) rendered together in one unified `#projects` showcase and dedicated detail pages.
6. **06 Contact & Socials (`Email + auto-logo platforms`)**: Manage email and social links (`LinkedIn`, `GitHub`, `WhatsApp`, `Reddit`, `Medium`, `Hashnode`, `Substack`, `Dev.to`, `X`, custom blogs) with automatic SVG logo fetching.
7. **07 Media Library (`Photos, SVGs, resume PDFs`)**: Secure multipart image/SVG/PDF upload (`sharp` optimization to WebP, SVG script sanitization, `%PDF-` header check) and active-reference deletion protection (`409` guard).
8. **08 Nav & SEO (`Menu order & intro toggle`)**: Configure navigation labels/visibility, intro sequence toggle, and SEO metadata (design tokens locked).
9. **09 Version History (`Restore snapshots`)**: Restore any saved historical draft or published snapshot cleanly.
