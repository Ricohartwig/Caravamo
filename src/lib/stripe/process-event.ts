import type Stripe from "stripe";
import { DISPUTE_FEE_CENTS } from "@/lib/stripe/webhook-guard";
import { archiveEInvoice } from "@/lib/einvoice/pipeline";
import { decideReverseCharge } from "@/lib/stripe/reverse-charge";
import type { createServiceSupabaseClient } from "@/lib/supabase/admin";

type Service = NonNullable<ReturnType<typeof createServiceSupabaseClient>>;

function stripeId(value: string | { id: string } | null | undefined) {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

function orgIdFrom(object: { metadata?: Stripe.Metadata | null; client_reference_id?: string | null }) {
  return object.metadata?.organization_id ?? object.client_reference_id ?? null;
}

async function organizationIdForInvoice(supabase: Service, invoice: Stripe.Invoice) {
  const fromMeta = invoice.metadata?.organization_id ?? invoice.parent?.subscription_details?.metadata?.organization_id ?? null;
  if (fromMeta) return fromMeta;
  const customerId = stripeId(invoice.customer);
  if (!customerId) return null;
  const { data } = await supabase.from("organizations").select("id").eq("stripe_customer_id", customerId).maybeSingle();
  return data?.id ?? null;
}

export async function processStripeEvent(supabase: Service, event: Stripe.Event) {
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const organizationId = orgIdFrom(session);
    const customerId = stripeId(session.customer);
    if (organizationId && customerId) {
      await supabase.from("organizations").update({ stripe_customer_id: customerId }).eq("id", organizationId);
    }
    const subscriptionId = stripeId(session.subscription);
    if (organizationId && session.mode === "subscription" && subscriptionId) {
      const planId = session.metadata?.tariff_plan_id;
      if (planId) {
        const { data: existing } = await supabase.from("subscriptions").select("id").eq("stripe_subscription_id", subscriptionId).maybeSingle();
        if (!existing) {
          await supabase.from("subscriptions").insert({
            organization_id: organizationId,
            tariff_plan_id: planId,
            stripe_subscription_id: subscriptionId,
            status: "active",
          });
        }
      }
    }
    if (organizationId && session.metadata?.boost && session.metadata.vehicle_id) {
      const boost = session.metadata.boost;
      await supabase
        .from("vehicles")
        .update({
          is_top: boost === "top",
          is_highlight: boost === "highlight",
          is_gallery: boost === "galerie",
        })
        .eq("id", session.metadata.vehicle_id)
        .eq("organization_id", organizationId);
    }
  }

  if (event.type.startsWith("customer.subscription.")) {
    const subscription = event.data.object as Stripe.Subscription;
    const status = event.type === "customer.subscription.deleted" ? "canceled" : subscription.status;
    const periodEnd = subscription.items.data[0]?.current_period_end;
    const { data: existing } = await supabase.from("subscriptions").select("id").eq("stripe_subscription_id", subscription.id).maybeSingle();
    if (existing) {
      await supabase
        .from("subscriptions")
        .update({
          status,
          current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
        })
        .eq("id", existing.id);
    }
  }

  if (event.type === "invoice.finalized" || event.type === "invoice.paid" || event.type === "invoice.payment_failed") {
    const invoice = event.data.object as Stripe.Invoice;
    const organizationId = await organizationIdForInvoice(supabase, invoice);
    if (!organizationId) return;
    const status = event.type === "invoice.paid" ? "paid" : event.type === "invoice.payment_failed" ? "payment_failed" : "open";
    const amount = event.type === "invoice.paid" ? (invoice.amount_paid ?? invoice.amount_due ?? 0) : (invoice.amount_due ?? 0);
    const { data: existing } = await supabase.from("invoices").select("id").eq("stripe_invoice_id", invoice.id).maybeSingle();
    let invoiceId = existing?.id;
    if (!invoiceId) {
      const { data } = await supabase
        .from("invoices")
        .insert({
          organization_id: organizationId,
          stripe_invoice_id: invoice.id,
          amount_cents: amount,
          currency: (invoice.currency ?? "eur").toUpperCase(),
          status,
          issued_at: new Date().toISOString(),
        })
        .select("id")
        .single();
      invoiceId = data?.id;
    } else {
      await supabase.from("invoices").update({ status, amount_cents: amount }).eq("id", invoiceId);
    }

    if (event.type === "invoice.finalized" && invoiceId) {
      const [{ data: organization }, { data: location }] = await Promise.all([
        supabase.from("organizations").select("name, vat_id, vies_checked_at").eq("id", organizationId).maybeSingle(),
        supabase.from("locations").select("country, street, city").eq("organization_id", organizationId).limit(1).maybeSingle(),
      ]);
      const tax = decideReverseCharge({
        sellerCountry: "DE",
        buyerCountry: location?.country ?? "DE",
        vatId: organization?.vat_id ?? null,
        viesValid: Boolean(organization?.vies_checked_at),
      });
      const gross = amount;
      const net = tax.reverseCharge ? gross : Math.round(gross / 1.19);
      await archiveEInvoice(supabase, {
        organizationId,
        invoiceId,
        document: {
          invoiceNumber: invoice.number ?? invoice.id,
          issueDate: new Date().toISOString().slice(0, 10),
          currency: "EUR",
          sellerName: "Caravamo",
          sellerVatId: "DE000000000",
          sellerStreet: "Marktplatz 1",
          sellerCity: "Dresden",
          buyerName: organization?.name ?? "Händler",
          buyerVatId: organization?.vat_id ?? "",
          buyerCountry: location?.country ?? "DE",
          lineDescription: "Caravamo Abrechnung",
          netCents: net,
          vatCents: gross - net,
          grossCents: gross,
          reverseCharge: tax.reverseCharge,
          format: "xrechnung",
        },
      });
    }
  }

  if (event.type.startsWith("charge.dispute.")) {
    const dispute = event.data.object as Stripe.Dispute;
    const { data: existingDispute } = await supabase.from("disputes").select("id").eq("stripe_dispute_id", dispute.id).maybeSingle();
    if (existingDispute) {
      await supabase.from("disputes").update({ status: dispute.status, reason: dispute.reason, fee_cents: DISPUTE_FEE_CENTS }).eq("id", existingDispute.id);
    } else {
      await supabase.from("disputes").insert({
        stripe_dispute_id: dispute.id,
        status: dispute.status,
        reason: dispute.reason,
        fee_cents: DISPUTE_FEE_CENTS,
      });
    }
  }
}
