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

  if (pathname.startsWith("/studio")) {
    if (pathname === "/studio/login") {
      const res = NextResponse.next();
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }

    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token || token.length < 20) {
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
  matcher: ["/studio/:path*", "/api/cms/:path*"],
};
