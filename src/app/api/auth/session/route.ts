import { NextRequest, NextResponse } from "next/server";
import { getRequestAdminSession } from "@/lib/auth/session";
import { isStudioDisabled } from "@/lib/data/public-snapshot";

export async function GET(req: NextRequest) {
  if (isStudioDisabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const session = getRequestAdminSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, email: session.email }, { status: 200 });
}
