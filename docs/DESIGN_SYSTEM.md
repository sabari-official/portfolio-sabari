# DESIGN SYSTEM: Studio Nocturne / Crimson Aperture

> **Owner**: Sabarivasan  
> **Direction**: Editorial AI & Software Engineering Portfolio  
> **Antislop Dials**: `ENERGY 3` (Bold) / `RHYTHM 3` (Asymmetric, mixed compositions) / `MOTION 3` (Parallax, camera-style choreography, WebGL atmospheric stage)  
> **Impeccable Mode**: `Experience` (Public Portfolio) · `Operate` (Private CMS & Live Preview Studio)  
> **Governance**: Strictly developer-controlled in source code. Never editable through the CMS.

---

## 1. Design Rationale (R-31 Purpose Log)

- **Why Obsidian Ground + Crimson Rim Accent?** All 8 personal studio photographs feature Sabarivasan in matte black streetwear with warm tungsten key lighting and `#E6323A` crimson rim illumination. Grounding the interface in obsidian (`#0B0B0D`) lets his cutout silhouettes emerge organically from the canvas rather than sitting inside boxed photo cards.
- **Why Syne + Plus Jakarta Sans + IBM Plex Mono?** `Syne` gives monumental architectural identity to Sabarivasan's name and chapter headers without mimicking generic Inter/Space Grotesk SaaS templates; `Plus Jakarta Sans` ensures comfortable long-form reading across case studies; `IBM Plex Mono` serves exclusively as a technical coordinate/index voice (`01 /`, stack tags, code blocks).
- **Why Mixed RHYTHM 3 Single-Scroll Architecture + Dedicated Detail Pages?** The public landing route (`/`) follows a single continuous chronological story: `Home -> About -> Experience -> Skills -> Projects & Case Studies (unified showcase container) -> Contact`. Legacy routes (`/about`, `/skills`, `/projects`, `/case-studies`, `/contact`) seamlessly redirect to `/#<section>`. Clicking into `/projects/[slug]` opens an **Engineering Blueprint / Product Specification** view, while `/case-studies/[slug]` switches to an editorial **Technical Monograph** reading view with sticky chapter contents.
- **Why Distinct Mobile vs. Desktop/Tablet Experiences?** Desktop/Tablet (`>= 768px`) uses wide 12-column editorial spreads, asymmetric sticky/split rails, and the `Enter Selected Work` aperture scroll trigger. Mobile (`< 768px`) uses a custom poster-arch Hero, circular portrait header in About, horizontal snap Experience cards, touch-pill Skills category switcher, unified vertical Work feed, and floating `MobileBottomDock` (`Home`, `Work`, `Connect`, `Index` drawer), retaining GPU-friendly GSAP clip/stagger animations tailored to mobile viewports.
- **Why 2.5D Photography + Budgeted WebGL Atmospheric Shader?** Full 3D worlds obscure engineering depth behind novelty; instead, a single lightweight GLSL fragment shader creates a subtle pointer-reactive crimson rim field behind Sabarivasan's cutout portraits while DOM layers move smoothly around him.

---

## 2. Color Palette (WCAG AA Verified)

Strictly **2 core neutrals + 1 studio paper ink + 1 deliberate crimson accent**:

| Token | Hex | Role | Contrast Verified |
|---|---|---|---|
| `--bg-obsidian` | `#0B0B0D` | Primary page canvas | Base |
| `--bg-graphite` | `#141519` | Elevated surface / sticky panels | Base |
| `--bg-elevated` | `#1B1D23` | Active surface / hover panel | Base |
| `--border-hairline` | `#262830` | Structural 1px dividers | Structural |
| `--border-strong` | `#3A3D48` | Interactive control borders | `3.1:1+` non-text on `#0B0B0D` |
| `--ink-primary` | `#F4F1EA` | Primary headlines & body copy | `17.43:1` on `#0B0B0D`, `16.17:1` on `#141519` |
| `--ink-secondary` | `#A6A39B` | Supporting descriptions & metadata | `7.80:1` on `#0B0B0D`, `7.24:1` on `#141519` |
| `--ink-muted` | `#8A8780` | Technical indices & captions | `5.49:1` on `#0B0B0D` |
| `--accent-crimson` | `#D1232B` | Primary CTA fill & focal markers | `5.32:1` with `#FFFFFF` ink (verified > 4.5:1) |
| `--accent-rim` | `#FF6B70` | Text links, active crimson highlights | `7.11:1` on `#0B0B0D`, `7.25:1` on `#141519` |
| `--status-live` | `#38B87C` | Verified live deployment / published dot | Functional state only |
| `--status-draft` | `#E09F3E` | Draft / in-progress indicator | Functional state only |

*Rules*: No blue-purple gradients, no rainbow accents, no blurred neon orbs behind every card, no glassmorphism on more than 1 floating control surface (top navigation bar only).

---

## 3. Typography System

Loaded via `next/font/google` (self-hosted `.woff2` at build time, `display: swap`):

| Role | Font Family | Weights | Fluid Scale (`clamp`) | Line Height | Usage |
|---|---|---|---|---|---|
| Display Hero | `Syne` | 700, 800 | `clamp(2.75rem, 6.2vw, 6rem)` | `0.96` | `SABARIVASAN`, Intro lockup, Major section titles |
| Section H2 | `Syne` | 700 | `clamp(1.85rem, 3.6vw, 3.25rem)` | `1.05` | Page section headings |
| Editorial H3 | `Plus Jakarta Sans` | 600, 700 | `clamp(1.25rem, 1.9vw, 1.75rem)` | `1.25` | Project titles, Case Study subsections |
| Body Lead | `Plus Jakarta Sans` | 400, 500 | `clamp(1.0625rem, 1.3vw, 1.25rem)` | `1.6` | Hero positioning, About lead |
| Body Copy | `Plus Jakarta Sans` | 400, 500 | `1rem` (`16px`) | `1.68` | Case study narrative, descriptions (60-72ch max) |
| Technical Mono | `IBM Plex Mono` | 400, 500 | `0.8125rem` (`13px`) - `0.875rem` | `1.5` | Indices (`01`), stack tags, architecture tables, code |

---

## 4. Spacing, Grid & Responsive Rules

- **Container**: Max-width `1380px` centered with symmetric horizontal gutters:
  - Mobile (`<640px`): `20px`
  - Tablet (`640px - 1024px`): `36px`
  - Laptop / Desktop (`>1024px`): `clamp(40px, 5vw, 80px)`
- **Grid System**: 12-column fluid CSS grid on desktop (`gap: 24px`), 6-column on tablet (`gap: 20px`), single column stack on mobile (`gap: 16px`).
- **Section Rhythm**: Vertical padding `clamp(4.5rem, 10vw, 8.5rem)` varied intentionally between full-viewport photographic stage (Hero), compact index strips, and generous editorial reading spreads.
- **Border Radius Scale**: Crisp architectural geometry (`2px` hairline tags, `8px` interactive panels/buttons, `14px` featured media frames). Never uniform pill shapes across every component.
- **Touch Targets**: Minimum `44x44px` hit target on all mobile/desktop buttons, nav items, tabs, and links, with at least `8px` spacing between adjacent targets.

---

## 5. Personal Photography & Visual Storytelling Matrix (Phase 3)

All 8 genuine photographs in `D:\sabari\me` were inspected for pose, gaze direction, lighting, and resolution. The 5 RGB images with baked-in checkerboard backgrounds are alpha-matted cleanly into transparent cutouts (`public/photos/*.webp` + fallback PNG) so Sabarivasan stands directly inside the Obsidian Studio stage without rectangular card borders.

| Photo Asset | Natural Size | Pose & Gaze Direction | Assigned Experience | Focal Point | Start -> End Transform | Layer Depth & Camera Motion | Mobile Adaptation |
|---|---|---|---|---|---|---|---|
| `2. Home.png` (`home-stride.webp`) | `1024x1536` | Full-body forward stride, collar grip, gazing up-right | **Home Hero Stage** | Upper torso & face (`50% 24%`) | `y: 28px, scale: 1.04` -> `y: -18px, scale: 1.0` | Midground subject (`z: 2`) in front of crimson rim shader (`z: 1`), behind foreground display wordmark (`z: 3` edge overlap); subtle pointer parallax (`+-12px X, +-8px Y`) | Centered above/beside condensed headline; parallax disabled on touch, crisp reveal preserved |
| `Confident Streetwear Stride with Red Rim Light.png` (`intro-stride.webp`) | `1024x1536` | Confident stride, red rim halo on curls & shoulders | **Animated Intro Gate** | Face & glasses (`50% 22%`) | `clip-path: inset(12% 18% 12% 18%)`, `scale: 1.12` -> `inset(0%)`, `scale: 1.0` | Aperture iris expand (`1.1s`, `cubic-bezier(0.7, 0, 0.3, 1)`), subtle rim light sweep | Same aperture reveal scaled cleanly to `72vw` frame |
| `Thoughtful Look in Black with Red Rim Light.png` (`about-thoughtful.webp`) | `1024x1536` | Mid-thigh stance, hands in pockets, thoughtful look up-right | **About & Philosophy** | Eyes & glasses (`48% 20%`) | `x: -24px, opacity: 0.2` -> `x: 0, opacity: 1` + scrubbed `y: 20px -> -20px` | Sticky left portrait (`z: 2`) tracking beside scrolling biographical chapters | Stacks cleanly at top of About header (`max-h-[420px]`) |
| `5. skills.png` (`skills-downward.webp`) | `1024x1536` | Looking downward toward lower-right, hands in pockets | **Skills & Technologies Stage** | Downward gaze (`50% 18%`) | `y: -16px` -> `y: +12px` (scroll-scrubbed) | Positioned above/left of the categorized Technology Ecosystem so his gaze visually directs attention into the stack matrix | Compact inline header portrait beside category filter |
| `4. Projects.png` (`projects-point.webp`) | `1312x1199` | Seated leaning forward, pointing diagonally up-right | **Projects & Case Studies Header** | Extended index finger & eyes (`42% 28%`) | `x: -30px, scale: 0.96` -> `x: 0, scale: 1.0` | Anchored bottom-left pointing directly toward the `01 / 02 / 03` Project & Case Study index on the right | Compact landscape crop above project mode switcher |
| `Young Man Pointing in Studio Lighting.png` (`case-study-point.webp`) | `1024x1536` | Standing pointing up-right with vivid crimson rim light | **Case Studies Editorial Spotlight** | Face & pointing hand (`48% 24%`) | `clip-path: inset(0 0 100% 0)` -> `inset(0 0 0% 0)` (`0.85s`) | Parallax depth `1.15x` relative to architectural metadata column | Clean top banner cutout |
| `6. Expernencie and Achivements.png` (`lab-sleeve-roll.webp`) | `1024x1536` | Walking forward rolling up sleeve, action focus | **Engineering Experience** | Rolled sleeve & stride (`52% 30%`) | `scale: 1.05, y: 24px` -> `scale: 1.0, y: -12px` | Left editorial anchor beside the dedicated `#experience` career, education, and achievement chapters | Horizontal snap card strip above stacked credentials |
| `7. Contact.png` (`contact-point.webp`) | `1431x1099` | Seated close-up, warm expression, pointing left | **Contact & Social Channels** | Eyes & pointing left hand (`62% 26%`) | `x: 32px, opacity: 0` -> `x: 0, opacity: 1` | Right column pointing leftward at email copy control and auto-logo social cards (LinkedIn, GitHub, WhatsApp, etc.) | Full-width portrait header above direct social channels |

---

## 6. Motion & Camera Choreography System

- **Primary Engine**: GSAP `3.12+` + `ScrollTrigger` (inside `gsap.context()` + `gsap.matchMedia()`), paired with CSS custom-bezier hover/focus micro-interactions.
- **Timing Scale**:
  - Instant micro-feedback (hover border, button press, active indicator): `180ms` (`cubic-bezier(0.22, 1, 0.36, 1)`)
  - Component/tab state transition (Project <-> Case Study toggle, filter): `320ms` (`cubic-bezier(0.22, 1, 0.36, 1)`)
  - Photographic aperture & section reveal: `750ms - 950ms` (`cubic-bezier(0.7, 0, 0.3, 1)`)
  - Cinematic intro sequence (`AnimatedIntroGate.tsx`): `000-100` coordinate counter, cinema letterbox bars, SVG aperture ring sweep, optical light beam, portrait focus reveal, and split-curtain exit with immediate `Skip Intro` (`0ms` exit).
- **Reduced Motion (`prefers-reduced-motion: reduce`)**: Disables intro delay, disables scroll parallax and WebGL pointer sway, keeps all content immediately visible at `opacity: 1`.
- **Mobile Motion Policy**: Retains key photographic reveals and crisp state transitions; disables multi-layer pointer parallax and lowers WebGL shader resolution (`dpr: 1`, `30fps` cap or static gradient aura on low-power devices); zero scroll-jacking.

---

## 7. Accessibility Standards

- Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`), single `<h1>` per route, zero skipped heading levels.
- Skip-to-main-content link visible on first `Tab`.
- High-contrast `:focus-visible` `2px solid #FF6B70` outline with `3px` offset on every interactive element.
- Explicit `width` and `height` on all `<img>` assets; `fetchpriority="high"` on Hero portrait (never lazy-loaded).
- All interactive controls use native `<button type="button">` or `<a href>`; no clickable `<div>` elements.
