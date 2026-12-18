import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self' https://hn.algolia.com https://dev.to",
      "media-src 'self' blob:",
      "frame-ancestors 'self'",
    ].join("; "),
  },
];

export default function createNextConfig(phase: string): NextConfig {
  const devDistDir = process.env.STUDIO_DIST_DIR || ".next-dev";
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? devDistDir : ".next",
    serverExternalPackages: ["better-sqlite3", "sharp"],
    images: {
      unoptimized: true,
    },
    async headers() {
      return [
        {
          source: "/(.*)",
          headers: securityHeaders,
        },
      ];
    },
  };
}
