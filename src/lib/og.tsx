import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { floorplanGroup } from "@/lib/drawings/floorplan";
import { TYPICAL_SIZE, vehicleGroup, type Paint } from "@/lib/drawings/vehicle";
import type { Bed, Category } from "@/lib/vehicle";

export const OG_SIZE = { width: 1200, height: 630 };
const font = () => readFileSync(join(process.cwd(), "src/fonts/barlow-latin-700.ttf"));
const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

/** Vorschaubild für geteilte Links: Text links oben, Zeichnung auf der Straße. */
export function ogImage({ title, line, category = "teilintegriert", bed, paint = { body: "#f4f6f7", accent: "#f0a51f" } }: { title: string; line?: string; category?: Category; bed?: Bed; paint?: Paint }) {
  const { length } = TYPICAL_SIZE[category];
  let art: string, w: number, h: number;
  if (bed) {
    const p = floorplanGroup("teilintegriert", bed, 690, 225);
    w = 760; h = Math.round((760 * (p.h + 12)) / (p.w + 12));
    art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 ${p.w + 12} ${p.h + 12}">${p.svg}</svg>`;
  } else {
    w = Math.round(length * 1.02); h = Math.round((w * 330) / length);
    art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -326 ${length} 330">${vehicleGroup(category, paint)}</svg>`;
  }
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: "#1f3a50", color: "#fff", fontFamily: "Barlow" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 74, background: "#142736", display: "flex" }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={uri(art)} width={w} height={h} alt="" style={{ position: "absolute", right: 50, bottom: bed ? 20 : 30 }} />
      <div style={{ position: "absolute", left: 56, top: 44, right: 56, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 32, color: "#f0a51f" }}>Caravamo</div>
        <div style={{ fontSize: title.length > 34 ? 58 : 72, lineHeight: 1.08, marginTop: 8 }}>{title}</div>
        {line && <div style={{ fontSize: 34, marginTop: 14, opacity: 0.85 }}>{line}</div>}
      </div>
    </div>,
    { ...OG_SIZE, fonts: [{ name: "Barlow", data: font(), weight: 700, style: "normal" }] },
  );
}
