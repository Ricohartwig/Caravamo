import type { ReactNode } from "react";

export type BedGlyphKind =
  | "doppel"
  | "franzoesisch"
  | "kingsize"
  | "einzel"
  | "etagen"
  | "etagen3"
  | "hub"
  | "ohne-hub"
  | "alkoven"
  | "schlafdach";

const glyphs: Record<BedGlyphKind, () => ReactNode> = {
  doppel: Doppelbett,
  franzoesisch: FranzoesischesBett,
  kingsize: KingsizeBett,
  einzel: Einzelbetten,
  etagen: Etagenbett,
  etagen3: Etagenbett3er,
  hub: Hubbett,
  "ohne-hub": OhneHubbett,
  alkoven: Alkovenbett,
  schlafdach: Schlafdach,
};

export function BedGlyph({ kind, className }: { kind: BedGlyphKind; className?: string }) {
  const Glyph = glyphs[kind];
  return (
    <svg
      viewBox="0 0 64 48"
      aria-hidden="true"
      className={className ?? "h-10 w-[3.35rem] text-pine"}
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

/** Top-down double bed with two pillows. */
function Doppelbett() {
  return (
    <>
      <rect x="14" y="8" width="36" height="32" rx="2.5" />
      <rect x="18" y="12" width="11" height="7" rx="1.5" />
      <rect x="35" y="12" width="11" height="7" rx="1.5" />
    </>
  );
}

/** Top-down French bed with chamfered walkway corner. */
function FranzoesischesBett() {
  return (
    <>
      <path d="M14 8h36v24.5L38 40H14V8z" />
      <rect x="18" y="12" width="11" height="7" rx="1.5" />
      <rect x="35" y="12" width="11" height="7" rx="1.5" />
    </>
  );
}

/** Top-down kingsize bed, wider with rounded foot. */
function KingsizeBett() {
  return (
    <>
      <path d="M10 8h44v26c0 3.3-2.7 6-6 6H16c-3.3 0-6-2.7-6-6V8z" />
      <rect x="15" y="12" width="13" height="7" rx="1.5" />
      <rect x="36" y="12" width="13" height="7" rx="1.5" />
    </>
  );
}

/** Top-down twin singles stacked vertically. */
function Einzelbetten() {
  return (
    <>
      <rect x="14" y="7" width="36" height="15" rx="2" />
      <rect x="18" y="10.5" width="9" height="6" rx="1.4" />
      <rect x="14" y="26" width="36" height="15" rx="2" />
      <rect x="18" y="29.5" width="9" height="6" rx="1.4" />
    </>
  );
}

/** Side view: two bunk levels. */
function Etagenbett() {
  return (
    <>
      <path d="M16 12h32" />
      <path d="M16 12v5.5h32V12" />
      <path d="M16 28h32" />
      <path d="M16 28v5.5h32V28" />
      <path d="M18 12v21.5" />
      <path d="M46 12v21.5" />
    </>
  );
}

/** Side view: three bunk levels. */
function Etagenbett3er() {
  return (
    <>
      <path d="M16 8h32" />
      <path d="M16 8v4.5h32V8" />
      <path d="M16 20h32" />
      <path d="M16 20v4.5h32V20" />
      <path d="M16 32h32" />
      <path d="M16 32v4.5h32V32" />
      <path d="M18 8v28.5" />
      <path d="M46 8v28.5" />
    </>
  );
}

/** Side view: drop-down bed in a cabin frame with arrows. */
function Hubbett() {
  return (
    <>
      <rect x="12" y="8" width="40" height="32" rx="2" />
      <path d="M18 22h28" />
      <path d="M18 22v6h28v-6" />
      <path d="M32 14v4" />
      <path d="M29.5 16.5L32 14l2.5 2.5" />
      <path d="M32 34v-4" />
      <path d="M29.5 31.5L32 34l2.5-2.5" />
    </>
  );
}

/** Hubbett with a diagonal strike-through. */
function OhneHubbett() {
  return (
    <>
      <Hubbett />
      <path d="M18 38L46 10" />
    </>
  );
}

/** Side view: alcove bed over the cab. */
function Alkovenbett() {
  return (
    <>
      <path d="M10 36h8l3-7 4-6h8V12h23v24H54" />
      <path d="M28 36h20" />
      <circle cx="22" cy="36" r="3.8" />
      <circle cx="46" cy="36" r="3.8" />
      <path d="M14 26h12v4.5H14z" />
      <path d="M17 18.5h9V12" />
      <path d="M33 17h12v7H33z" />
    </>
  );
}

/** Side view: pop-top / sleeping roof. */
function Schlafdach() {
  return (
    <>
      <path d="M10 36h7l3-7.5 4-6h32v13.5H54" />
      <path d="M26 36h22" />
      <circle cx="22" cy="36" r="3.6" />
      <circle cx="46" cy="36" r="3.6" />
      <path d="M16 28.5h12v-5l-3.2-4H16z" />
      <path d="M32 22.5h14v6H32z" />
      <path d="M28 22.5l10-11.5 12 3.5" />
      <path d="M30.5 22.5h17.5" />
    </>
  );
}
