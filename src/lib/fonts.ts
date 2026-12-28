import localFont from "next/font/local";

/** Selbst gehostet und vorgeladen. Next passt die Ersatzschrift an, damit beim Laden nichts springt. */
export const sans = localFont({
  src: [
    { path: "../fonts/barlow-latin-400-normal.woff2", weight: "400" }, { path: "../fonts/barlow-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/barlow-latin-600-normal.woff2", weight: "600" }, { path: "../fonts/barlow-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-barlow", display: "swap",
});
export const display = localFont({ src: [{ path: "../fonts/barlow-semi-condensed-latin-600-normal.woff2", weight: "600" }], variable: "--font-barlow-semi", display: "swap" });
