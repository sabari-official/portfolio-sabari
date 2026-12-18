# SECURITY ARCHITECTURE

## 1. Threat Model & Controls

| Threat | Mitigation Implemented |
|---|---|
| **Unauthorized CMS / API Access** | Next.js `middleware.ts` + server route `requireAdminSession()` verify an `HttpOnly`, `SameSite=Lax` token against `admin_sessions` in SQLite (checked for expiry & revocation). Public discovery of `/studio` or `/api/cms/*` yields login gate or `401 Unauthorized` with zero data leakage. |
| **Credential Brute Force** | Per-IP + per-account sliding-window rate limiter in `rate_limits` (`max 8 attempts / 15 min`), paired with `crypto.scryptSync` (16-byte random salt, `N=16384`) and `crypto.timingSafeEqual`. |
| **CSRF on CMS Mutations** | `SameSite=Lax` session cookie + explicit Origin/Host verification helper (`verifySameOrigin(request)`) on all `POST`/`PUT`/`PATCH`/`DELETE` handlers. |
| **XSS / Design Tampering via CMS** | Zero rich-HTML (`innerHTML`) or user-supplied CSS/JS rendering. Case studies use strictly typed `CaseStudyBlock` JSON validated by Zod. Uploaded SVGs are sanitized to strip `<script>`, `<foreignObject>`, `javascript:` URIs, and `on*` attributes. |
| **Malicious File Uploads** | Magic-byte signature check (`PNG`, `JPEG`, `WebP`, `SVG`), max file size limit (10MB images), UUID-renamed storage in `public/uploads/`, and strict allowlist. |
| **Contact Spam / Abuse** | Zod validation, honeypot check, length bounds, and per-IP rate limiting (`5 requests / 15 min`). |
| **Security Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and strict CSP boundaries. |
| **Secret Management** | Admin bootstrap credentials & session secret live exclusively in `.env.local` (gitignored); never committed or documented. |
