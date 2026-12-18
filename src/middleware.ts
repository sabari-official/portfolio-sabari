import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "sabari_studio_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const studioDisabled =
    process.env.VERCEL === "1" ||
    process.env.DISABLE_STUDIO === "true" ||
    process.env.ENABLE_STUDIO !== "true";

  if (studioDisabled) {
    if (pathname.startsWith("/api/cms")) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    // Pass /studio/* straight through to src/app/studio/layout.tsx so it renders 404 without redirecting to login
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const hasTokenFormat = Boolean(token && token.length >= 20);

  // In standalone `npm run studio` mode, Studio owns the entire local origin and boots directly to Login/Studio
  if (
    process.env.STUDIO_STANDALONE === "true" &&
    !pathname.startsWith("/studio") &&
    !pathname.startsWith("/api/")
  ) {
    const target = hasTokenFormat ? "/studio" : "/studio/login";
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (pathname.startsWith("/studio")) {
    if (pathname === "/studio/login") {
      const res = NextResponse.next();
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }

    if (!hasTokenFormat) {
      const loginUrl = new URL("/studio/login", request.url);
      return NextResponse.redirect(loginUrl);
    }

    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (pathname.startsWith("/api/cms")) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/about",
    "/skills",
    "/contact",
    "/projects/:path*",
    "/studio/:path*",
    "/api/cms/:path*",
  ],
};
