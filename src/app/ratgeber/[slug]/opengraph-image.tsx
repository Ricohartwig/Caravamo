import { guideBySlug } from "@/content/guides";
import { OG_SIZE, ogImage } from "@/lib/og";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Ratgeber auf Caravamo";
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  return ogImage({ title: g?.title ?? "Ratgeber", category: "kastenwagen" });
}
