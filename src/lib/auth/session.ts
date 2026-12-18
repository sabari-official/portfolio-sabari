import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getDb } from "../db";
import { ensureSeeded } from "../db/seed";
import { generateSessionToken, hashSessionToken } from "./crypto";

export const SESSION_COOKIE_NAME = "sabari_studio_session";
const SESSION_TTL_SECONDS = 60 * 60 * 2; // 2-hour session TTL; cleared automatically when browser closes

export interface AdminSessionInfo {
  sessionId: string;
  userId: string;
  email: string;
}

export function createAdminSession(userId: string): { token: string; expiresAt: number } {
  const db = getDb();
  ensureSeeded(db);
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  db.prepare(
    "INSERT INTO admin_sessions (id, user_id, token_hash, expires_at, revoked, created_at) VALUES (?, ?, ?, ?, 0, ?)"
  ).run(`sess-${crypto.randomUUID()}`, userId, tokenHash, expiresAt, new Date().toISOString());
  return { token, expiresAt };
}

export function verifySessionToken(rawToken: string | undefined): AdminSessionInfo | null {
  if (!rawToken) return null;
  const db = getDb();
  ensureSeeded(db);
  const tokenHash = hashSessionToken(rawToken);
  const now = Math.floor(Date.now() / 1000);
  const row = db
    .prepare(
      `SELECT s.id as session_id, s.user_id, u.email
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.revoked = 0 AND s.expires_at > ?`
    )
    .get(tokenHash, now) as { session_id: string; user_id: string; email: string } | undefined;

  if (!row) return null;
  return { sessionId: row.session_id, userId: row.user_id, email: row.email };
}

export async function getServerAdminSession(): Promise<AdminSessionInfo | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export function getRequestAdminSession(req: NextRequest): AdminSessionInfo | null {
  const raw = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export function revokeSessionToken(rawToken: string | undefined): void {
  if (!rawToken) return;
  const db = getDb();
  const tokenHash = hashSessionToken(rawToken);
  db.prepare("UPDATE admin_sessions SET revoked = 1 WHERE token_hash = ?").run(tokenHash);
}

export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin) return true; // non-browser or same-origin curl without Origin header
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}
