import { OG_SIZE, ogImage } from "@/lib/og";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Wohnwagen auf Caravamo";
export default function Image() { return ogImage({ title: "Wohnwagen kaufen", category: "wohnwagen" }); }
