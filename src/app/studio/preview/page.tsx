import { notFound, redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth/session";
import { isStudioDisabled } from "@/lib/data/public-snapshot";
import { getPortfolioSnapshot } from "@/lib/db/queries";
import { LivePortfolioShell } from "@/components/portfolio/layout/LivePortfolioShell";
import { LiveSingleScrollView } from "@/components/portfolio/views/LiveSingleScrollView";

export const dynamic = "force-dynamic";

export default async function StudioPreviewPage() {
  if (isStudioDisabled()) {
    notFound();
  }
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/studio/login");
  }

  const draft = getPortfolioSnapshot("draft");

  return (
    <LivePortfolioShell initialSnapshot={draft} isPreviewFrame>
      <LiveSingleScrollView isPreview />
    </LivePortfolioShell>
  );
}
