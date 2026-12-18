import { NextRequest, NextResponse } from "next/server";
import { getRequestAdminSession } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  const session = getRequestAdminSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, email: session.email }, { status: 200 });
}
