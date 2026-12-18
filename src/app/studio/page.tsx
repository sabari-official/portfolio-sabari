import { notFound, redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth/session";
import { isStudioDisabled } from "@/lib/data/public-snapshot";
import { getDb } from "@/lib/db";
import {
  getPortfolioSnapshot,
  listContentVersions,
  listMediaAssets,
} from "@/lib/db/queries";
import { StudioWorkspace } from "@/components/cms/StudioWorkspace";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  if (isStudioDisabled()) {
    notFound();
  }
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/studio/login");
  }

  const db = getDb();
  const draft = getPortfolioSnapshot("draft");
  const published = getPortfolioSnapshot("published");
  const media = listMediaAssets();
  const versions = listContentVersions(50);
  const messages = db
    .prepare(
      "SELECT id, sender_name, sender_email, subject, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 50"
    )
    .all() as Array<{
    id: string;
    sender_name: string;
    sender_email: string;
    subject: string;
    message: string;
    is_read: number;
    created_at: string;
  }>;

  return (
    <StudioWorkspace
      adminEmail={session.email}
      initialDraft={draft}
      initialPublished={published}
      initialMedia={media}
      initialVersions={versions}
      initialMessages={messages}
    />
  );
}
