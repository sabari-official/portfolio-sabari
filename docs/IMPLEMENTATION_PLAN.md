# IMPLEMENTATION PLAN & TASK CHECKLIST

## Sequence of Delivery
1. **Scaffold Next.js 15 + TypeScript + Tailwind v4 App** in `d:\sabari`.
2. **Process Personal Photographs (`D:\sabari\me`)**: Cleanly extract alpha transparency on the 5 RGB checkerboard portraits and convert all 8 portraits into optimized `.webp` + `.png` assets in `public/photos/`, visually verifying every single cutout.
3. **Database, Auth & Seed Layer**: Build SQLite schema (`src/lib/db/`), Zod validators (`src/lib/validation/`), scrypt auth & rate-limiter (`src/lib/auth/`), and seed exclusively verified content provided by Sabarivasan.
4. **Design System & Motion Foundation**: Implement `globals.css` tokens, fonts (`Syne`, `Plus Jakarta Sans`, `IBM Plex Mono`), GSAP ScrollTrigger choreography, Three.js `<StudioAtmosphereCanvas />`, and accessible navigation/footer with discreet CMS trigger.
5. **Public Portfolio Pages (Pages 1-7)**:
   - Skippable Animated Intro gate
   - Home (`/`) with ordered narrative sections
   - About (`/about`)
   - Skills (`/skills`)
   - Projects (`/projects`, `/projects/[slug]`) with dual Projects / Case Studies switcher + GitHub & Live Demo support
   - Case Studies (`/case-studies`, `/case-studies/[slug]`) with architectural diagrams, tables, code blocks
   - Contact (`/contact`) with validated form & verified social links
6. **Private Content-Only CMS (`/studio`)**:
   - Login (`/studio/login`)
   - Overview Dashboard
   - Profile / Experience / Education / Achievements Editor
   - Skills Editor with Automatic Simple Icons / Devicon Logo Lookup + Local Caching
   - Projects Editor + Case Study Structured Block Editor
   - Media Library with Usage Tracking & Safe Delete
   - Contact & Navigation Label Manager
   - **Live Preview Studio** (Desktop/Tablet/Mobile, Draft vs. Published compare, Autosave, Version History & Restore)
7. **Automated & Browser Verification**:
   - Vitest unit/API/security suite
   - Production `npm run build`
   - Playwright E2E + responsive (`320`, `390`, `820`, `1440`) + accessibility + security verification
8. **Final Documentation Pass**: Complete `CMS_DOCUMENTATION.md`, `PERFORMANCE.md`, `TESTING.md`, `DEPLOYMENT.md`, `PROJECT_CONTEXT.md`, and `README.md`.
