import { NextRequest, NextResponse } from "next/server";
import {
  revokeSessionToken,
  SESSION_COOKIE_NAME,
  verifySameOrigin,
} from "@/lib/auth/session";
import { isStudioDisabled } from "@/lib/data/public-snapshot";

export async function POST(req: NextRequest) {
  if (isStudioDisabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  revokeSessionToken(token);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
