import { ImageResponse } from "next/og";
import { exteriorSvg } from "@/lib/drawings/scene";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Caravamo, Marktplatz für Wohnmobile und Wohnwagen";

export default function Image() {
  const svg = `data:image/svg+xml;base64,${Buffer.from(exteriorSvg("teilintegriert", { body: "#f4f6f7", accent: "#f0a51f" }, "alpen")).toString("base64")}`;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: "#1f3a50" }}>
      <img src={svg} width={1200} height={750} alt="" style={{ position: "absolute", top: -90, left: 0 }} />
      <div style={{ position: "absolute", top: 0, left: 0, display: "flex", flexDirection: "column", background: "#1f3a50", color: "white", padding: "34px 44px" }}>
        <div style={{ fontSize: 64, fontWeight: 700 }}>Caravamo</div><div style={{ fontSize: 30 }}>Wohnmobile und Wohnwagen kaufen und verkaufen</div>
      </div>
    </div>, size);
}
