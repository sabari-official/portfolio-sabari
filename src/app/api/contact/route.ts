import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashIp } from "@/lib/auth/crypto";
import { verifySameOrigin } from "@/lib/auth/session";
import { getPublicPortfolioSnapshot, isStudioDisabled } from "@/lib/data/public-snapshot";
import { contactSubmissionSchema } from "@/lib/validation/schemas";

const vercelRateMap = new Map<string, { count: number; resetAt: number }>();

function checkMemoryRate(key: string, max: number, windowSec: number): { allowed: boolean; retryAfter: number } {
  const now = Math.floor(Date.now() / 1000);
  const existing = vercelRateMap.get(key);
  if (!existing || existing.resetAt <= now) {
    vercelRateMap.set(key, { count: 1, resetAt: now + windowSec });
    return { allowed: true, retryAfter: 0 };
  }
  if (existing.count >= max) {
    return { allowed: false, retryAfter: Math.max(1, existing.resetAt - now) };
  }
  existing.count += 1;
  return { allowed: true, retryAfter: 0 };
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = contactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const snapshot = getPublicPortfolioSnapshot();
  if (!snapshot.contact.formEnabled) {
    return NextResponse.json(
      { error: "Contact form submissions are currently paused. Please reach out via email directly." },
      { status: 403 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";
  const ipHash = hashIp(ip);

  if (isStudioDisabled()) {
    const rate = checkMemoryRate(`contact:${ipHash}`, 5, 15 * 60);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please try again in ${rate.retryAfter} seconds.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || snapshot.contact.email;
    const fromEmail = process.env.CONTACT_FROM_EMAIL;
    if (!resendKey || !toEmail || !fromEmail) {
      return NextResponse.json(
        { error: "Contact delivery is not configured yet. Please email directly." },
        { status: 503 }
      );
    }

    try {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: parsed.data.email,
          subject: `[Portfolio] ${parsed.data.subject}`,
          text: `From: ${parsed.data.name} <${parsed.data.email}>\n\n${parsed.data.message}`,
        }),
      });
      if (!emailRes.ok) {
        return NextResponse.json({ error: "Unable to dispatch email right now." }, { status: 502 });
      }
    } catch {
      return NextResponse.json({ error: "Unable to dispatch email right now." }, { status: 502 });
    }
    return NextResponse.json(
      { ok: true, message: "Thank you. Your message has been received." },
      { status: 201 }
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getDb } = require("@/lib/db") as typeof import("@/lib/db");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { ensureSeeded } = require("@/lib/db/seed") as typeof import("@/lib/db/seed");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { checkRateLimit } = require("@/lib/auth/rate-limit") as typeof import("@/lib/auth/rate-limit");

  const db = getDb();
  ensureSeeded(db);
  const rate = checkRateLimit(db, `contact:${ipHash}`, 5, 15 * 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Please try again in ${rate.retryAfterSeconds} seconds.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  db.prepare(
    "INSERT INTO contact_messages (id, sender_name, sender_email, subject, message, ip_hash, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)"
  ).run(
    `msg-${crypto.randomUUID()}`,
    parsed.data.name,
    parsed.data.email,
    parsed.data.subject,
    parsed.data.message,
    ipHash,
    new Date().toISOString()
  );

  return NextResponse.json(
    { ok: true, message: "Thank you. Your message has been received." },
    { status: 201 }
  );
}
