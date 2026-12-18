import { notFound } from "next/navigation";
import { isStudioDisabled } from "@/lib/data/public-snapshot";

export const dynamic = "force-dynamic";

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isStudioDisabled()) {
    notFound();
  }
  return <>{children}</>;
}
