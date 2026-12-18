# PERFORMANCE ARCHITECTURE

## 1. Asset & Rendering Optimizations Implemented
- **Self-Hosted Fonts (`next/font/google`)**: `Syne`, `Plus Jakarta Sans`, and `IBM Plex Mono` are compiled at build time into self-hosted `.woff2` subsets with `font-display: swap`.
- **Alpha-Matted WebP Portraits**: All 8 personal portraits (`D:\sabari\me`) were processed from `1.3MB - 2.1MB` PNGs into `84KB - 187KB` transparent `.webp` assets (`~92%` size reduction) with explicit `width` and `height` attributes to prevent CLS.
- **LCP Priority**: Hero portrait (`home-stride.webp`) uses eager loading and `fetchPriority="high"` in HTML. Below-the-fold portraits use `loading="lazy"`.
- **Budgeted WebGL Shader (`StudioAtmosphereCanvas`)**: Dynamically imported (`ssr: false`), capped at `dpr <= 1.5` (`dpr: 1` on mobile), throttled to `~30fps` on mobile, paused via `IntersectionObserver` when scrolled out of view, and skipped entirely under `prefers-reduced-motion: reduce`.
- **Zero External Runtime Logo Calls**: Skill SVGs are resolved and cached locally in `public/uploads/tech-logos/` during CMS authoring, eliminating third-party icon fetches on public page views.
- **Production Bundle Sizes** (observed from `next build`):
  - Shared First Load JS: `103 kB`
  - `/` First Load JS: `158 kB`
  - `/projects/[slug]` and `/case-studies/[slug]` First Load JS: `106 kB`
