import type { Bed, Category } from "@/lib/vehicle";

/** Grundriss von oben, 1 Einheit = 1 cm. Fahrtrichtung rechts, Einstieg unten. */
const L = "#8a9aa5"; // Möbellinie
const BED = "#dfe8ee";
const PILLOW = "#ffffff";
const SEAT = "#c9d8cd";

const rect = (x: number, y: number, w: number, h: number, fill = "#fff", r = 5, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${L}" stroke-width="2" ${extra}/>`;

const pillowV = (x: number, y: number, h: number) => rect(x, y, 26, h, PILLOW, 8);

type Plan = { svg: string; length: number };

function rear(bed: Bed, W: number): Plan {
  switch (bed) {
    case "einzelbetten":
      return { length: 205, svg: rect(8, 8, 192, 82, BED) + pillowV(14, 18, 62) + rect(8, W - 90, 192, 82, BED) + pillowV(14, W - 80, 62) + rect(8, 92, 70, W - 184, BED) + rect(150, 94, 40, W - 188, "#f1f4f6", 3) };
    case "querbett":
      return { length: 150, svg: rect(8, 8, 138, W - 16, BED) + rect(18, 14, 54, 26, PILLOW, 8) + rect(82, 14, 54, 26, PILLOW, 8) };
    case "queensbett":
      return { length: 215, svg: rect(8, W / 2 - 74, 196, 148, BED, 14) + pillowV(14, W / 2 - 66, 60) + pillowV(14, W / 2 + 6, 60) + rect(8, 8, 60, W / 2 - 86, "#f1f4f6", 3) + rect(8, W / 2 + 78, 60, W / 2 - 86, "#f1f4f6", 3) };
    case "etagenbett":
      return { length: 215, svg: rect(8, 8, 200, 80, BED) + pillowV(14, 18, 60) + `<path d="M8 98H208" stroke="${L}" stroke-width="2" stroke-dasharray="7 6"/>` + rect(16, 16, 200, 80, "none", 5, 'stroke-dasharray="7 6"') + `<path d="M196 100v26M184 100v26M184 108h12M184 118h12" stroke="${L}" stroke-width="2"/>` + rect(8, W - 80, 130, 72, "#fff") + `<circle cx="42" cy="${W - 44}" r="18" fill="none" stroke="${L}" stroke-width="2"/>` };
    case "hubbett":
      return { length: 130, svg: rect(8, 8, 116, W - 16, "#fff") + `<path d="M62 8V${W - 8}" stroke="${L}" stroke-width="2"/><circle cx="35" cy="${W / 2}" r="20" fill="none" stroke="${L}" stroke-width="2"/><path d="M70 20L116 ${W - 20}M116 20L70 ${W - 20}" stroke="${L}" stroke-width="1.5"/>` };
  }
}

/** Zeichnet einen schematischen Grundriss; Länge folgt den Fahrzeugmaßen. */
export function floorplanGroup(category: Category, bed: Bed, lengthCm: number, widthCm = 220): { svg: string; w: number; h: number } {
  const W = Math.max(195, Math.min(235, widthCm));
  const len = Math.max(440, Math.min(840, lengthCm));
  const caravan = category === "wohnwagen";
  const r = rear(bed, W);
  const x = r.length + 8;
  let s = r.svg;
  const cabLen = caravan ? 0 : 165;
  const body = len - cabLen;
  const lounge = caravan ? 175 : 130;
  const middle = body - x - lounge - 10;

  if (bed !== "etagenbett" && bed !== "hubbett" && middle > 70) {
    const bath = Math.min(95, middle);
    s += rect(x, 8, bath, 84) + `<ellipse cx="${x + 30}" cy="38" rx="15" ry="19" fill="none" stroke="${L}" stroke-width="2"/>` + rect(x + bath - 38, 16, 28, 28, "#fff", 8);
  }
  const kx = body - lounge - 98 < x ? x : body - lounge - 98;
  const kw = Math.min(92, body - lounge - kx - 4);
  if (kw > 40) {
    s += rect(kx, W - 68, kw, 60) + `<circle cx="${kx + 20}" cy="${W - 38}" r="11" fill="none" stroke="${L}" stroke-width="2"/><circle cx="${kx + 46}" cy="${W - 38}" r="11" fill="none" stroke="${L}" stroke-width="2"/>`;
    if (kw > 80) s += rect(kx + 64, W - 52, 22, 28, "#f1f4f6", 6);
  }
  // Sitzgruppe
  const gx = body - lounge;
  if (caravan) {
    s += `<path d="M${gx} 8H${body - 48}Q${body - 20} 12 ${body - 14} ${W / 2}Q${body - 20} ${W - 12} ${body - 48} ${W - 8}H${gx + 60}V${W - 58}H${body - 68}V58H${gx}Z" fill="${SEAT}" stroke="${L}" stroke-width="2"/>` + rect(gx + 26, 72, 74, W - 144, "#fff", 8);
  } else {
    s += rect(gx, 8, 44, 92, SEAT, 8) + rect(gx + 52, 14, 66, 80, "#fff", 8);
    if (bed === "hubbett") s += rect(gx - 4, 6, 142, W - 12, "none", 8, 'stroke-dasharray="9 7" style="stroke:#1f3a50"');
    const cx = body + 20;
    s += rect(cx, 26, 50, 52, SEAT, 12) + rect(cx, W - 78, 50, 52, SEAT, 12) + `<circle cx="${cx + 78}" cy="52" r="17" fill="none" stroke="${L}" stroke-width="4"/>`;
  }
  const doorX = caravan ? gx - 10 : gx + 30;
  const nose = caravan
    ? `M12 2H${len - 34}Q${len - 4} 8 ${len} ${W / 2}Q${len - 4} ${W - 8} ${len - 34} ${W - 2}H12Q2 ${W - 2} 2 ${W - 12}V12Q2 2 12 2Z`
    : `M12 2H${body - 6}L${len - 70} 10Q${len - 8} 18 ${len} ${W / 2}Q${len - 8} ${W - 18} ${len - 70} ${W - 10}L${body - 6} ${W - 2}H12Q2 ${W - 2} 2 ${W - 12}V12Q2 2 12 2Z`;
  const hull = `<path d="${nose}" fill="#fbfcfd" stroke="#1f3a50" stroke-width="6" stroke-linejoin="round"/>`;
  const entry = `<path d="M${doorX} ${W - 2}h58" stroke="#fbfcfd" stroke-width="8"/><path d="M${doorX} ${W}v52M${doorX} ${W + 52}A58 58 0 0 0 ${doorX + 58} ${W}" fill="none" stroke="#1f3a50" stroke-width="2.500"/>`;
  return { svg: hull + s + entry, w: len + 4, h: W + 58 };
}
