import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/db/seed";
import { isStudioDisabled } from "@/lib/data/public-snapshot";
import { hashIp, verifyPassword } from "@/lib/auth/crypto";
import { checkRateLimit, clearRateLimit } from "@/lib/auth/rate-limit";
import {
  createAdminSession,
  SESSION_COOKIE_NAME,
  verifySameOrigin,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  if (isStudioDisabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid credentials format", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = getDb();
  ensureSeeded(db);

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";
  const rateKey = `login:${hashIp(ip)}`;
  const rate = checkRateLimit(db, rateKey, 8, 15 * 60);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Try again in ${rate.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const user = db
    .prepare("SELECT id, email, password_hash FROM admin_users WHERE email = ?")
    .get(email) as { id: string; email: string; password_hash: string } | undefined;

  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  clearRateLimit(db, rateKey);
  const session = createAdminSession(user.id);

  const response = NextResponse.json({ ok: true, email: user.email });
  // Strict browser session cookie (no maxAge) -> compulsory re-login whenever browser restarts
  response.cookies.set(SESSION_COOKIE_NAME, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return response;
}
