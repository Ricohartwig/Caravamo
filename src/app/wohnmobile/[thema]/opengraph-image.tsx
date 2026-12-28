import { topicByPath } from "@/content/topics";
import { OG_SIZE, ogImage } from "@/lib/og";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Fahrzeuge auf Caravamo";
export default async function Image({ params }: { params: Promise<{ thema: string }> }) {
  const t = topicByPath(`/wohnmobile/${(await params).thema}`);
  return ogImage({ title: t?.h1 ?? "Wohnmobile kaufen", category: t?.category, bed: t?.bed });
}
