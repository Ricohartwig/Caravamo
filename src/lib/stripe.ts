import "server-only";
import Stripe from "stripe";
import { adminClient } from "@/lib/supabase/server";

export const stripeReady = Boolean(process.env.STRIPE_SECRET_KEY);
let client: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY fehlt.");
  // STRIPE_TEST_PORT leitet die Aufrufe im automatischen Test auf einen lokalen Ersatz um.
  const test = process.env.STRIPE_TEST_PORT ? { host: "127.0.0.1", port: Number(process.env.STRIPE_TEST_PORT), protocol: "http" as const } : {};
  return (client ??= new Stripe(process.env.STRIPE_SECRET_KEY, test));
}

/** Preise werden über Lookup-Keys gefunden, damit Sandbox und Live ohne Code-Änderung funktionieren. */
export async function priceId(lookupKey: string) {
  const { data } = await stripe().prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  if (!data[0]) throw new Error(`Stripe-Preis ${lookupKey} fehlt. scripts/stripe-setup.mjs legt ihn an.`);
  return data[0].id;
}

export async function ensureCustomer(userId: string, email: string, name: string) {
  const db = adminClient();
  const { data } = await db.from("profiles").select("stripe_customer_id").eq("id", userId).single();
  if (data?.stripe_customer_id) return data.stripe_customer_id as string;
  const customer = await stripe().customers.create({ email, name, preferred_locales: ["de"], metadata: { user_id: userId } }, { idempotencyKey: `caravamo-kunde-${userId}` });
  await db.from("profiles").update({ stripe_customer_id: customer.id }).eq("id", userId);
  return customer.id;
}

/** Holt immer den aktuellen Stand aus Stripe. Die Reihenfolge der Webhooks spielt dadurch keine Rolle. */
export async function syncSubscription(subscriptionId: string) {
  const sub = await stripe().subscriptions.retrieve(subscriptionId);
  const db = adminClient();
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const { data: profile } = await db.from("profiles").select("id, dealers(id)").eq("stripe_customer_id", customer).maybeSingle();
  const joined = profile?.dealers as unknown as { id: string } | { id: string }[] | null | undefined;
  const dealerId = Array.isArray(joined) ? joined[0]?.id : joined?.id;
  const item = sub.items.data[0];
  const plan = item?.price.lookup_key;
  if (!dealerId || !plan) { console.error("Abo ohne passenden Händler oder Preis", subscriptionId); return; }
  const { error } = await db.rpc("sync_dealer_subscription", {
    p_dealer: dealerId, p_subscription: sub.id, p_plan: plan, p_status: sub.status,
    p_period_end: item.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null,
    p_cancel: sub.cancel_at_period_end || Boolean(sub.cancel_at),
  });
  if (error) throw new Error(`Abo-Abgleich fehlgeschlagen: ${error.message}`);
}
