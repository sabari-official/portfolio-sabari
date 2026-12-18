"use client";

import { usePortfolioSnapshot } from "../layout/LivePortfolioShell";
import { SingleScrollPortfolio } from "./SingleScrollPortfolio";

export function LiveSingleScrollView({ isPreview = false }: { isPreview?: boolean }) {
  const snapshot = usePortfolioSnapshot();
  return <SingleScrollPortfolio snapshot={snapshot} isPreview={isPreview} />;
}
