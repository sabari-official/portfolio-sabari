import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCmsAuth } from "@/lib/auth/guard";
import { lookupAndCacheTechLogo } from "@/lib/tech-logos/fetcher";

const lookupSchema = z.object({
  name: z.string().trim().min(1).max(80),
  forceRefresh: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Skill name is required" }, { status: 400 });
  }

  const result = await lookupAndCacheTechLogo(parsed.data.name, parsed.data.forceRefresh);
  return NextResponse.json(result);
}
