"use server";

import { redirect } from "next/navigation";
import { requireDealerSession } from "@/lib/dealer/session";
import { BOOST_PRODUCTS, getStripe, type BoostKind } from "@/lib/stripe/client";
import { decideReverseCharge } from "@/lib/stripe/reverse-charge";
import { publicEnv } from "@/lib/env";

export async function startSubscriptionCheckout(formData: FormData) {
  const session = await requireDealerSession(["owner", "accounting"]);
  if (!session.organization) return;
  const stripe = getStripe();
  const planId = String(formData.get("plan_id") ?? "");
  const { data: plan } = await session.supabase.from("tariff_plans").select("*").eq("id", planId).maybeSingle();
  if (!stripe) redirect("/haendler-dashboard/abrechnung?hinweis=stripe");
  if (!plan?.stripe_price_id) redirect("/haendler-dashboard/abrechnung?hinweis=tarif");
  const tax = decideReverseCharge({
    sellerCountry: "DE",
    buyerCountry: String(formData.get("buyer_country") ?? "DE"),
    vatId: session.organization.vat_id,
    viesValid: Boolean(session.organization.vies_checked_at),
  });
  const base = publicEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    allowed_payment_method_types: ["sepa_debit", "card"],
    allow_promotion_codes: true,
    customer: session.organization.stripe_customer_id ?? undefined,
    line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
    success_url: `${base}/haendler-dashboard/abrechnung?ok=1`,
    cancel_url: `${base}/haendler-dashboard/abrechnung`,
    client_reference_id: session.organization.id,
    subscription_data: {
      metadata: {
        organization_id: session.organization.id,
        tariff_plan_id: plan.id,
      },
    },
    metadata: {
      organization_id: session.organization.id,
      tariff_plan_id: plan.id,
      reverse_charge: tax.reverseCharge ? "1" : "0",
    },
  });
  if (checkout.url) redirect(checkout.url);
}

export async function startBoostCheckout(formData: FormData) {
  const session = await requireDealerSession(["owner", "accounting", "sales"]);
  if (!session.organization) return;
  const stripe = getStripe();
  const kind = String(formData.get("boost") ?? "") as BoostKind;
  const vehicleId = String(formData.get("vehicle_id") ?? "");
  const product = BOOST_PRODUCTS[kind];
  if (!product || !vehicleId) return;
  if (!stripe) redirect("/haendler-dashboard/marketing?hinweis=stripe");
  const base = publicEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const checkout = await stripe.checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: ["sepa_debit", "card", "klarna", "paypal"],
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: product.amountCents,
        product_data: { name: `Boost ${product.name}` },
      },
    }],
    success_url: `${base}/haendler-dashboard/marketing?boost=1`,
    cancel_url: `${base}/haendler-dashboard/marketing`,
    metadata: { organization_id: session.organization.id, vehicle_id: vehicleId, boost: kind },
  });
  if (checkout.url) redirect(checkout.url);
}

export async function openCustomerPortal() {
  const session = await requireDealerSession(["owner", "accounting"]);
  if (!session.organization) return;
  const stripe = getStripe();
  const { data: organization } = await session.supabase
    .from("organizations")
    .select("stripe_customer_id")
    .eq("id", session.organization.id)
    .maybeSingle();
  if (!stripe || !organization?.stripe_customer_id) redirect("/haendler-dashboard/abrechnung?hinweis=portal");
  const base = publicEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const portal = await stripe.billingPortal.sessions.create({
    customer: organization.stripe_customer_id,
    return_url: `${base}/haendler-dashboard/abrechnung`,
  });
  redirect(portal.url);
}

export async function saveBillingVat(formData: FormData) {
  const session = await requireDealerSession(["owner", "accounting"]);
  if (!session.organization) return;
  await session.supabase
    .from("organizations")
    .update({ vat_id: String(formData.get("vat_id") ?? "") || null, vies_checked_at: null })
    .eq("id", session.organization.id);
}
