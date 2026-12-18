import { getPublicPortfolioSnapshot } from "@/lib/data/public-snapshot";
import { LivePortfolioShell } from "@/components/portfolio/layout/LivePortfolioShell";

export default function PublicPortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const snapshot = getPublicPortfolioSnapshot();
  const disableLiveSse =
    process.env.VERCEL === "1" || process.env.DISABLE_STUDIO === "true";

  return (
    <LivePortfolioShell initialSnapshot={snapshot} disableLiveSse={disableLiveSse}>
      {children}
    </LivePortfolioShell>
  );
}
