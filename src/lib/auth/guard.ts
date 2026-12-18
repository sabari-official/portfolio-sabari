import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isStudioDisabled } from "@/lib/data/public-snapshot";
import { getRequestAdminSession, verifySameOrigin, type AdminSessionInfo } from "./session";

export function requireCmsAuth(
  req: NextRequest,
  requireSameOrigin = false
): { session: AdminSessionInfo; error?: never } | { session?: never; error: NextResponse } {
  if (isStudioDisabled()) {
    return { error: NextResponse.json({ error: "Not available in production" }, { status: 404 }) };
  }
  if (requireSameOrigin && !verifySameOrigin(req)) {
    return { error: NextResponse.json({ error: "Forbidden origin" }, { status: 403 }) };
  }
  const session = getRequestAdminSession(req);
  if (!session) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session };
}

export function revalidatePublicPortfolio(): void {
  for (const p of ["/", "/about", "/skills", "/projects", "/contact", "/llms.txt"]) {
    revalidatePath(p);
  }
  revalidatePath("/projects/[slug]", "page");
}
