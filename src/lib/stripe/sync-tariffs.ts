import { getStripe } from "@/lib/stripe/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export async function syncTariffPlansWithStripe(supabase: SupabaseClient<Database>) {
  const stripe = getStripe();
  if (!stripe) return { synced: 0, skipped: true };
  const { data: plans } = await supabase.from("tariff_plans").select("id, code, name, monthly_price_cents, stripe_product_id, stripe_price_id");
  let synced = 0;
  for (const plan of plans ?? []) {
    if (plan.stripe_price_id || !plan.monthly_price_cents) continue;
    const product = plan.stripe_product_id
      ? await stripe.products.retrieve(plan.stripe_product_id)
      : await stripe.products.create({ name: plan.name, metadata: { tariff_code: plan.code } });
    const price = await stripe.prices.create({
      product: product.id,
      currency: "eur",
      unit_amount: plan.monthly_price_cents,
      recurring: { interval: "month" },
      metadata: { tariff_code: plan.code },
    });
    await supabase.from("tariff_plans").update({ stripe_product_id: product.id, stripe_price_id: price.id }).eq("id", plan.id);
    synced += 1;
  }
  return { synced, skipped: false };
}
