# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## 1. Product Vision
Deliver an immersive, photographic, and technically sophisticated personal portfolio website and private content-only CMS for **Sabarivasan**, an Applied AI and Software Engineer building intelligence into applications.

## 2. Target Audience
- Engineering leaders, AI/ML hiring managers, startup founders, and technical collaborators evaluating Sabarivasan's shipped systems, architectural reasoning, and full-stack engineering rigor.

## 3. Core Public Experiences
1. **Animated Intro (`/intro` gate on initial visit)**: Short (~1.8s) studio-lit aperture reveal with Skip Intro button, session memory, and reduced-motion bypass.
2. **Home (`/`)**: Ordered narrative flow established from portfolio research:
   - Hero identity + positioning + full-body studio portrait
   - Selected Projects (with instant Projects <-> Case Studies mode preview)
   - Case Studies Spotlight
   - Expertise & Technologies (categorized with cached official SVGs)
   - Currently in the Lab (Agentic Systems, LLM Engineering, Applied ML, Systems Engineering)
   - About & Experience teaser
   - Let's Connect CTA
3. **About (`/about`)**: Engineering philosophy, background, verified Codetech Technologies Python Developer internship (Jan-Feb 2026, Telangana), education/achievements slots (CMS-managed, empty until verified), and visual storytelling with Sabarivasan's portraits.
4. **Skills (`/skills`)**: Categorized interactive technology explorer with genuine brand logos, descriptions, and zero percentage-bar clichés.
5. **Projects (`/projects` & `/projects/[slug]`)**: Dual-option explorer switching cleanly between **Projects** (with GitHub URL, Live Demo URL, or both as available, plus galleries and architecture) and **Case Studies** (with technical depth and direct links to deep-dive case study pages).
6. **Case Studies (`/case-studies` & `/case-studies/[slug]`)**: Editorial technical reader supporting rich structured blocks (challenge, approach, engineering focus, architecture diagrams, code blocks, tables, images, galleries, videos, trade-offs, limitations, and future improvements).
7. **Contact (`/contact`)**: Verified Email (`sabarivasanoff@gmail.com`), GitHub (`https://github.com/sabari-official`), LinkedIn (`https://www.linkedin.com/in/sabarivasan-e/`), and rate-limited Zod-validated contact form.

## 4. Private Content-Only CMS (`/studio`)
- **Strict Separation**: CMS edits ONLY content, media, ordering, visibility, drafts, and publishing. Zero theme/color/font/CSS/JS/animation/layout editing.
- **Modules**: Dashboard, Profile & About Manager, Skills Manager (with automatic Simple Icons / Devicon logo retrieval + local caching), Project Manager, Structured Case Study Manager, Media Library (with usage tracking & accidental-deletion lock), Contact & Social Manager, Navigation Labels/Visibility Manager, and **Live Preview Studio** (Desktop/Tablet/Mobile viewports, Draft vs. Published toggle, Autosave, Version History & Restore, Unsaved-changes guard).
- **Isolated Local-Only Studio**: Zero visible admin links or public keyboard/footer shortcuts on the hosted portfolio. Private Studio is launched exclusively on localhost via `npm run studio` (`http://localhost:3001/studio/login`) and gated behind real server-side scrypt authentication + strict session cookies; `/studio` and `/api/cms/*` return `404` on `npm run dev` and Vercel.
