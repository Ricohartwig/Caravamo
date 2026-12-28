/**
 * Legt fehlende Produkte und Preise in Stripe an, passend zu src/config/plans.ts. Mehrfach ausführbar.
 * Aufruf: npm run stripe:setup   (liest STRIPE_SECRET_KEY aus .env.local, Sandbox oder Live je nach Schlüssel)
 */
import Stripe from "stripe";
import { DEALER_PLANS, PURCHASES } from "../src/config/plans";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "");
const wanted = [
  ...DEALER_PLANS.map((p) => ({ key: p.id as string, amount: p.amount as number, name: `Caravamo Paket: ${p.vehicles} Fahrzeuge`, monthly: true })),
  ...(["private", "dealer"] as const).map((s) => ({ key: PURCHASES.inserat.lookupKey[s] as string, amount: PURCHASES.inserat.amount[s] as number, name: `Caravamo Inserat ${s === "private" ? "Privat" : "Händler"}, 30 Tage`, monthly: false })),
  { key: PURCHASES.top.lookupKey.private, amount: PURCHASES.top.amount.private, name: "Caravamo Top-Inserat, 14 Tage", monthly: false },
  { key: PURCHASES.medien.lookupKey.private, amount: PURCHASES.medien.amount.private, name: "Caravamo Mehr Bilder und Video", monthly: false },
];
for (const w of wanted) {
  const { data: [current] } = await stripe.prices.list({ lookup_keys: [w.key], active: true, limit: 1 });
  if (current?.unit_amount === w.amount) { console.log("vorhanden", w.key); continue; }
  // Preise sind in Stripe unveränderlich: Bei neuem Betrag wandert der Schlüssel auf einen neuen Preis desselben Produkts.
  const product = current ? (typeof current.product === "string" ? current.product : current.product.id) : (await stripe.products.create({ name: w.name, tax_code: "txcd_10000000" })).id;
  await stripe.prices.create({ product, currency: "eur", unit_amount: w.amount, tax_behavior: "inclusive", lookup_key: w.key, transfer_lookup_key: true, ...(w.monthly ? { recurring: { interval: "month" as const } } : {}) });
  console.log(current ? "Betrag geändert" : "angelegt", w.key);
}
