import type { ReactNode } from "react";

export type BodyGlyphKind =
  | "teil"
  | "voll"
  | "alkoven"
  | "kasten"
  | "wohnwagen"
  | "dachzelt"
  | "urban";

const glyphs: Record<BodyGlyphKind, () => ReactNode> = {
  teil: Teilintegriert,
  voll: Vollintegriert,
  alkoven: Alkoven,
  kasten: Kastenwagen,
  wohnwagen: Wohnwagen,
  dachzelt: Dachzelt,
  urban: UrbanCamper,
};

export function BodyGlyph({ kind, className }: { kind: BodyGlyphKind; className?: string }) {
  const Glyph = glyphs[kind];
  return (
    <svg
      viewBox="0 0 96 48"
      aria-hidden="true"
      className={className ?? "h-9 w-[4.5rem] text-pine"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Glyph />
    </svg>
  );
}

/** Semi-integrated: distinct cab, living box steps up behind. */
function Teilintegriert() {
  return (
    <>
      <path d="M8 36.5h6.5l2.2-7.2 5.8-6.8h14.5l5.5-6.2h41.5v20.2H82" />
      <path d="M28 36.5h44" />
      <circle cx="22" cy="36.5" r="4.6" />
      <circle cx="72" cy="36.5" r="4.6" />
      <path d="M18.5 28.5h11.5v-5.2l-3.2-3.8H18.5z" />
      <path d="M42 22.5h18v7H42z" />
      <path d="M64 22.5h10v7H64z" />
    </>
  );
}

/** Fully integrated / A-class: continuous body, large windshield. */
function Vollintegriert() {
  return (
    <>
      <path d="M10 36.5h7l3.5-4.5 8-12.5h52v17H82" />
      <path d="M30 36.5h42" />
      <circle cx="24" cy="36.5" r="4.6" />
      <circle cx="72" cy="36.5" r="4.6" />
      <path d="M22 28.5l6.5-8.5h16v8.5H22z" />
      <path d="M48 20h14v8.5H48z" />
      <path d="M66 20h10v8.5H66z" />
    </>
  );
}

/** Alcove: sleeping box overhangs the cab. */
function Alkoven() {
  return (
    <>
      <path d="M8 36.5h7l2-6.5 5-6h10V12.5h46v24H82" />
      <path d="M28 36.5h44" />
      <circle cx="22" cy="36.5" r="4.6" />
      <circle cx="72" cy="36.5" r="4.6" />
      <path d="M14 24h14v5.5H14z" />
      <path d="M17.5 17.5h10.5V12.5" />
      <path d="M40 18.5h16v8H40z" />
      <path d="M60 18.5h12v8H60z" />
    </>
  );
}

/** Panel van / campervan: high-roof box silhouette. */
function Kastenwagen() {
  return (
    <>
      <path d="M10 36.5h7l3-8.5 4.5-6.5h55.5v15H82" />
      <path d="M28 36.5h44" />
      <circle cx="24" cy="36.5" r="4.6" />
      <circle cx="72" cy="36.5" r="4.6" />
      <path d="M17 28.5h12.5v-5.8l-3.5-4.2H17z" />
      <path d="M36 21.5h14v9H36z" />
      <path d="M54 21.5h8v9h-8z" />
      <path d="M66 21.5h10v9H66z" />
    </>
  );
}

/** Caravan / trailer with hitch on the right (nose forward). */
function Wohnwagen() {
  return (
    <>
      <path d="M14 36.5h48l6-3.5V16.5c0-2 1.5-3.5 3.5-3.5h2.5" />
      <path d="M14 36.5V18c0-2.2 1.8-4 4-4h40c2.2 0 4 1.8 4 4v14.5" />
      <path d="M71.5 13h8.5l4 5.5" />
      <circle cx="30" cy="36.5" r="4.6" />
      <circle cx="52" cy="36.5" r="4.6" />
      <path d="M22 20.5h10v8H22z" />
      <path d="M36 20.5h14v8H36z" />
      <path d="M54 20.5h8v8h-8z" />
    </>
  );
}

/** Passenger car with roof tent. */
function Dachzelt() {
  return (
    <>
      <path d="M12 36.5h6.5l3.5-7.5h36l4.5 7.5H78" />
      <path d="M22 29V22.5l8-7h20l8 7V29" />
      <path d="M18.5 29h43" />
      <circle cx="26" cy="36.5" r="4.2" />
      <circle cx="62" cy="36.5" r="4.2" />
      <path d="M28 22.5h10v6.5H28z" />
      <path d="M42 22.5h12v6.5H42z" />
      <path d="M34 15.5l10-8.5 10 8.5" />
      <path d="M36.5 15.5h15" />
    </>
  );
}

/** Compact urban camper van (optional). */
function UrbanCamper() {
  return (
    <>
      <path d="M10 36.5h7l3.5-7.5 5-6.5h48v14H82" />
      <path d="M28 36.5h44" />
      <circle cx="24" cy="36.5" r="4.6" />
      <circle cx="70" cy="36.5" r="4.6" />
      <path d="M17.5 29h13v-5.5l-3.8-4.5H17.5z" />
      <path d="M36 22.5h14v6.5H36z" />
      <path d="M54 22.5h8v6.5h-8z" />
      <path d="M66 22.5h8v6.5h-8z" />
    </>
  );
}
