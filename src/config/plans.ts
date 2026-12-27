/**
 * Preise und Leistungen. Einzige Quelle für Preisseite, Checkout und scripts/stripe-setup.mjs.
 * Beträge in Cent. Nach einer Preisänderung `npm run stripe:setup` erneut ausführen.
 * Technische Limits der Händler-Pakete stehen zusätzlich in der Tabelle `plans` (Migration 0001).
 */
export const PRIVATE_BASE = { durationDays: 30, maxImages: 8, maxActive: 3 } as const;

export const UPGRADES = {
  top: {
    name: "Top-Inserat",
    description: "14 Tage oben in den Suchergebnissen, gekennzeichnet als Top-Inserat",
    amount: 1990,
    lookupKey: "caravamo_upgrade_top",
  },
  medien: {
    name: "Mehr Bilder und Video",
    description: "Bis zu 25 Bilder und ein Rundgang-Video für dieses Inserat",
    amount: 990,
    lookupKey: "caravamo_upgrade_medien",
  },
  verlaengerung: {
    name: "Laufzeit verlängern",
    description: "30 weitere Tage online, auch nach Ablauf",
    amount: 990,
    lookupKey: "caravamo_upgrade_verlaengerung",
  },
} as const;
export type UpgradeId = keyof typeof UPGRADES;
export const isUpgrade = (v: unknown): v is UpgradeId => typeof v === "string" && v in UPGRADES;

export const DEALER_PLANS = {
  starter: {
    name: "Starter",
    pitch: "Für kleine Bestände",
    monthly: 4900,
    yearly: 49000,
    maxListings: 10 as number | null,
    maxImages: 15,
    features: ["Bis zu 10 aktive Fahrzeuge", "15 Bilder pro Fahrzeug", "Händlerprofil mit Kontakt und Impressum", "Anfragen im Dashboard und per E-Mail"],
    lookup: { month: "caravamo_starter_month", year: "caravamo_starter_year" },
  },
  pro: {
    name: "Pro",
    pitch: "Für Handelsbetriebe mit eigenem Hof",
    monthly: 12900,
    yearly: 129000,
    maxListings: 50 as number | null,
    maxImages: 30,
    features: ["Bis zu 50 aktive Fahrzeuge", "30 Bilder und ein Video pro Fahrzeug", "Volle Händlerseite mit Titelbild und Karte", "Anfragen im Dashboard und per E-Mail"],
    lookup: { month: "caravamo_pro_month", year: "caravamo_pro_year" },
  },
  enterprise: {
    name: "Enterprise",
    pitch: "Für Handelsgruppen",
    monthly: 29900,
    yearly: 299000,
    maxListings: null as number | null,
    maxImages: 40,
    features: ["Unbegrenzt aktive Fahrzeuge", "40 Bilder und ein Video pro Fahrzeug", "Volle Händlerseite mit Titelbild und Karte", "Vorgemerkt für den CSV- und XML-Import"],
    lookup: { month: "caravamo_enterprise_month", year: "caravamo_enterprise_year" },
  },
} as const;
export type PlanId = keyof typeof DEALER_PLANS;
export type Interval = "month" | "year";
export const isPlan = (v: unknown): v is PlanId => typeof v === "string" && v in DEALER_PLANS;
