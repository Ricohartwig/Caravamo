import { OG_SIZE, ogImage } from "@/lib/og";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Caravamo, Marktplatz für Wohnmobile und Wohnwagen";
export default function Image() { return ogImage({ title: "Wohnmobile und Wohnwagen kaufen und verkaufen" }); }
