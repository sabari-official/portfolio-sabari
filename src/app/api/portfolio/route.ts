import { NextResponse } from "next/server";
import { getPublicPortfolioSnapshot } from "@/lib/data/public-snapshot";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = getPublicPortfolioSnapshot();
  const isVercel = process.env.VERCEL === "1";
  return NextResponse.json(snapshot, {
    status: 200,
    headers: {
      "Cache-Control": isVercel
        ? "public, s-maxage=3600, stale-while-revalidate=86400"
        : "no-store",
    },
  });
}
