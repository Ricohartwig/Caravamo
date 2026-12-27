import type { Bed, Category } from "@/lib/vehicle";
import { TYPICAL_SIZE, vehicleGroup, type Paint } from "./vehicle";
import { floorplanGroup } from "./floorplan";

export type SceneName = "alpen" | "kueste" | "wald" | "see" | "abend";
export const SCENES: SceneName[] = ["alpen", "kueste", "wald", "see", "abend"];

const tree = (x: number, y: number, s: number, c: string) =>
  `<path d="M${x} ${y - 150 * s}L${x + 46 * s} ${y - 52 * s}H${x + 24 * s}L${x + 58 * s} ${y}H${x - 58 * s}L${x - 24 * s} ${y - 52 * s}H${x - 46 * s}Z" fill="${c}"/>`;

const BACK: Record<SceneName, string> = {
  alpen: `<rect width="1600" height="1000" fill="#bcd6e4"/><path d="M0 640L210 380L330 500L560 240L760 470L900 350L1130 590L1290 430L1600 660V820H0Z" fill="#8faec2"/><path d="M560 240L648 341L598 356L560 318L520 362L482 328ZM900 350L968 421L922 428L886 402L856 387ZM210 380L262 432L222 444L172 427Z" fill="#f5f9fb"/><path d="M0 700L260 560L520 690L840 560L1180 700L1600 560V840H0Z" fill="#5f8a78"/><path d="M0 760Q400 690 800 750T1600 730V860H0Z" fill="#7ba36f"/>${tree(120, 790, 1, "#3d6a58")}${tree(210, 800, 0.8, "#467663")}${tree(1480, 780, 1.1, "#3d6a58")}${tree(1395, 795, 0.75, "#467663")}`,
  kueste: `<rect width="1600" height="1000" fill="#cfe3ea"/><circle cx="1240" cy="230" r="70" fill="#fbf1d2"/><rect y="520" width="1600" height="330" fill="#5c97ab"/><path d="M0 560H420M560 590H980M1100 555H1600M200 640H700M900 660H1500" stroke="#83b4c3" stroke-width="6" stroke-linecap="round"/><path d="M0 520L0 430Q160 400 300 470T560 520Z" fill="#7d9b8a"/><path d="M1310 540l60 -150l0 150zM1378 540v-120l44 120z" fill="#f7fafb"/><path d="M1290 546h150l-22 28h-106z" fill="#2c4a5e"/><path d="M0 740Q500 690 900 740T1600 720V860H0Z" fill="#dccfa8"/><path d="M60 760q10 -60 0 -80M80 760q20 -50 34 -66M1500 750q-6 -50 6 -74M1524 750q14 -44 30 -58" stroke="#8c9a62" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  wald: `<rect width="1600" height="1000" fill="#d6e4dc"/><path d="M0 480Q400 380 800 460T1600 420V800H0Z" fill="#a4c2b0"/>${[80, 230, 370, 520, 690, 860, 1010, 1160, 1310, 1460, 1570].map((x, i) => tree(x, 700 + (i % 3) * 14, 1.9 + (i % 4) * 0.22, i % 2 ? "#5d8c75" : "#4d7d67")).join("")}${[0, 160, 1390, 1540].map((x, i) => tree(x, 790, 2.5 + (i % 2) * 0.3, "#325c4b")).join("")}<path d="M0 745Q600 710 1600 745V860H0Z" fill="#789a63"/>`,
  see: `<rect width="1600" height="1000" fill="#c4dbe9"/><path d="M0 560L240 400L420 500L700 360L980 520L1220 410L1600 560V640H0Z" fill="#7f9fb3"/><path d="M0 590Q300 520 640 580T1200 560T1600 590V650H0Z" fill="#547f70"/><rect y="640" width="1600" height="130" fill="#6fa3b8"/><path d="M240 400L330 450L560 640H100L0 640V560Z" fill="#fff" opacity=".06"/><path d="M80 670H460M620 700H1100M1200 665H1540M300 725H640" stroke="#97c0cf" stroke-width="5" stroke-linecap="round"/><path d="M0 760Q500 725 1000 755T1600 745V860H0Z" fill="#86a968"/>`,
  abend: `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4a65"/><stop offset=".34" stop-color="#5b7690"/><stop offset=".52" stop-color="#d9a27a"/><stop offset=".64" stop-color="#f3c787"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#dusk)"/><circle cx="470" cy="610" r="74" fill="#fbe3ac"/><path d="M0 610L300 470L520 600L820 440L1100 610L1380 480L1600 590V760H0Z" fill="#3f566b"/><path d="M0 720Q400 640 800 700T1600 670V860H0Z" fill="#2f4a48"/>${tree(1450, 770, 1.5, "#22393b")}${tree(1330, 780, 1, "#294345")}${tree(90, 780, 1.3, "#22393b")}<g fill="#e8eef2"><circle cx="220" cy="120" r="3"/><circle cx="640" cy="70" r="3"/><circle cx="900" cy="170" r="2.500"/><circle cx="1200" cy="90" r="3"/><circle cx="1420" cy="200" r="2.500"/><circle cx="420" cy="230" r="2.500"/></g>`,
};
const GROUND: Record<SceneName, [string, string]> = {
  alpen: ["#69757c", "#8fb07a"], kueste: ["#8b8f8c", "#d8caa0"], wald: ["#6d766f", "#6b8d58"], see: ["#6f7b81", "#7da061"], abend: ["#2c3a43", "#26403f"],
};

/** Außenansicht im Verhältnis 16:10. `zoom` rückt das Fahrzeug näher heran. */
export function exteriorSvg(category: Category, paint: Paint, scene: SceneName, zoom = 1): string {
  const size = TYPICAL_SIZE[category];
  const scale = Math.min(1180 / size.length, 1.95) * zoom;
  const x = zoom > 1 ? 1500 - size.length * scale : 800 - (size.length * scale) / 2;
  const y = 878;
  const [road, verge] = GROUND[scene];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000">${BACK[scene]}<rect y="800" width="1600" height="200" fill="${verge}"/><rect y="826" width="1600" height="120" fill="${road}"/><path d="M0 934H1600" stroke="#fff" stroke-opacity=".45" stroke-width="5"/><ellipse cx="${x + (size.length * scale) / 2}" cy="${y}" rx="${size.length * scale * 0.5}" ry="13" fill="#0b1a24" opacity=".35"/><g transform="translate(${x} ${y}) scale(${scale})">${vehicleGroup(category, paint)}</g>${scene === "abend" ? '<rect width="1600" height="1000" fill="#1d3247" opacity=".16"/>' : ""}</svg>`;
}

export function floorplanSvg(category: Category, bed: Bed, lengthCm: number, widthCm?: number): string {
  const p = floorplanGroup(category, bed, lengthCm, widthCm);
  const scale = 1280 / p.w;
  const fmt = (cm: number) => (cm / 100).toLocaleString("de-DE", { minimumFractionDigits: 2 }) + " m";
  const top = (1000 - p.h * scale) / 2 + 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000"><rect width="1600" height="1000" fill="#eef2f4"/><g transform="translate(160 ${top}) scale(${scale})">${p.svg}</g><g stroke="#1f3a50" stroke-width="3" fill="none"><path d="M160 ${top - 60}H1440M160 ${top - 78}v36M1440 ${top - 78}v36"/></g><rect x="690" y="${top - 90}" width="220" height="60" fill="#eef2f4"/><text x="800" y="${top - 46}" text-anchor="middle" font-family="Barlow, Arial, sans-serif" font-weight="600" font-size="40" fill="#1f3a50">${fmt(lengthCm)}</text></svg>`;
}
