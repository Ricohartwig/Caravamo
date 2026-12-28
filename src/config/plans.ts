/**
 * Preise und Leistungen, einzige Quelle für Preisseite und Checkout. Beträge in Cent, inkl. MwSt.
 * Die Beträge müssen zu den Stripe-Preisen passen: Händler-Pakete über `lookupKey`, siehe scripts/stripe-setup.mjs.
 * Kontingente stehen zusätzlich in der Tabelle `plans` (Migration schema).
 */
export const RUNTIME_DAYS = 30;
export const PRIVATE_IMAGES = 8;
export const DEALER_IMAGES = 30;

/** Videos nur bewerben, wenn Bunny Stream verbunden ist. */
export const HAS_VIDEO = Boolean(process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID);

export const PURCHASES = {
  inserat: {
    name: "Inserat für 30 Tage",
    description: "Dein Fahrzeug steht 30 Tage online",
    amount: { private: 499, dealer: 699 },
    lookupKey: { private: "caravamo-inserat-privat", dealer: "caravamo-inserat-haendler" },
  },
  top: {
    name: "Top-Inserat",
    description: "14 Tage oben in den Suchergebnissen, gekennzeichnet als Top-Inserat",
    amount: { private: 1990, dealer: 1990 },
    lookupKey: { private: "caravamo-upgrade-top", dealer: "caravamo-upgrade-top" },
  },
  medien: {
    name: HAS_VIDEO ? "Mehr Bilder und Video" : "Mehr Bilder",
    description: HAS_VIDEO ? "Bis zu 25 Bilder und ein Rundgang-Video für dieses Inserat" : "Bis zu 25 Bilder für dieses Inserat",
    amount: { private: 990, dealer: 990 },
    lookupKey: { private: "caravamo-upgrade-medien", dealer: "caravamo-upgrade-medien" },
  },
} as const;
export type PurchaseId = keyof typeof PURCHASES;
export const isPurchase = (v: unknown): v is PurchaseId => typeof v === "string" && v in PURCHASES;

/** Händler-Pakete nach Fahrzeugzahl, monatlich. */
export const DEALER_PLANS = [
  { id: "haendler-paket-3", vehicles: 3, amount: 2000 },
  { id: "haendler-paket-5", vehicles: 5, amount: 3200 },
  { id: "haendler-paket-10", vehicles: 10, amount: 6200 },
  { id: "haendler-paket-20", vehicles: 20, amount: 12000 },
  { id: "haendler-paket-30", vehicles: 30, amount: 17500 },
  { id: "haendler-paket-40", vehicles: 40, amount: 22900 },
  { id: "haendler-paket-100", vehicles: 100, amount: 53900 },
  { id: "haendler-paket-200", vehicles: 200, amount: 102800 },
] as const;
export type PlanId = (typeof DEALER_PLANS)[number]["id"];
export const getPlan = (id: string | null | undefined) => DEALER_PLANS.find((p) => p.id === id) ?? null;
export const isPlan = (v: unknown): v is PlanId => DEALER_PLANS.some((p) => p.id === v);

export const DEALER_FEATURES = [
  "Eigene Händlerseite mit Logo, Titelbild, Öffnungszeiten und Karte",
  HAS_VIDEO ? "Bis zu 30 Bilder und ein Rundgang-Video pro Fahrzeug" : "Bis zu 30 Bilder pro Fahrzeug",
  "Alle Anfragen im Dashboard und per E-Mail",
  "Fahrzeuge jederzeit austauschen, solange das Kontingent reicht",
];
