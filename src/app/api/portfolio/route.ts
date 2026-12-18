import { NextResponse } from "next/server";
import { getPublicPortfolioSnapshot } from "@/lib/data/public-snapshot";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = getPublicPortfolioSnapshot();
  return NextResponse.json(snapshot, { status: 200 });
}
