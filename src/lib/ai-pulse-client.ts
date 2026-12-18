import type { AiPulseItem } from "@/app/api/ai-pulse/route";

export async function fetchAiPulseItems(): Promise<AiPulseItem[]> {
  const response = await fetch("/api/ai-pulse", { cache: "no-store" });
  if (!response.ok) throw new Error(`Live inspiration request failed (${response.status})`);
  const data = (await response.json()) as { items?: AiPulseItem[] };
  return Array.isArray(data.items) ? data.items : [];
}
