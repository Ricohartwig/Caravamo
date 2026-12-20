import Stripe from "stripe";
import { getServerEnv } from "@/lib/env";

export function getStripe(): Stripe | null {
  const key = getServerEnv().STRIPE_SECRET_KEY;
  if (!key || key.includes("placeholder")) return null;
  return new Stripe(key);
}

export const BOOST_PRODUCTS = {
  top: { name: "Top", amountCents: 4900 },
  highlight: { name: "Highlight", amountCents: 2900 },
  galerie: { name: "Galerie", amountCents: 1900 },
} as const;

export type BoostKind = keyof typeof BOOST_PRODUCTS;
