import { revalidatePath } from "next/cache";
import type Stripe from "stripe";
import { isPurchase, PURCHASES } from "@/config/plans";
import { site } from "@/config/site";
import { sendMail } from "@/lib/email";
import { cents } from "@/lib/format";
import { stripe, stripeReady, syncSubscription } from "@/lib/stripe";
import { adminClient } from "@/lib/supabase/server";

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : v?.id);

async function fulfil(session: Stripe.Checkout.Session) {
  if (session.mode === "subscription") { const id = idOf(session.subscription); if (id) await syncSubscription(id); return; }
  if (session.payment_status !== "paid") return; // z. B. Lastschrift: folgt mit async_payment_succeeded
  const { listing_id: listingId, user_id: userId, purchase } = session.metadata ?? {};
  if (!listingId || !userId || !isPurchase(purchase)) return;
  const db = adminClient();
  const { data: applied, error } = await db.rpc("apply_listing_purchase", { p_listing: listingId, p_user: userId, p_upgrade: purchase, p_session: session.id, p_amount: session.amount_total, p_currency: session.currency });
  if (error) throw new Error(`Buchung fehlgeschlagen: ${error.message}`);
  const { data: l } = await db.from("listings").select("slug, make, model, status").eq("id", listingId).maybeSingle();
  if (l?.slug) revalidatePath(`/fahrzeug/${l.slug}`);
  revalidatePath("/");
  const to = session.customer_details?.email;
  if (applied && l && to) {
    const live = l.status === "active";
    await sendMail({
      to, key: `kauf/${session.id}`, subject: `${PURCHASES[purchase].name}: ${l.make} ${l.model}`, heading: live && purchase === "inserat" ? "Dein Inserat ist online" : "Deine Buchung ist aktiv",
      paragraphs: [live ? `${PURCHASES[purchase].name} für ${l.make} ${l.model} ist freigeschaltet.` : `Die Zahlung ist da. Bei ${l.make} ${l.model} fehlen noch Angaben. Ergänze sie im Konto und veröffentliche das Inserat ohne weitere Kosten.`],
      facts: [["Betrag", cents(session.amount_total ?? 0)]], button: live ? { label: "Inserat ansehen", path: `/fahrzeug/${l.slug}` } : { label: "Inserat bearbeiten", path: `/konto/inserate/${listingId}` },
    });
  }
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeReady || !secret) return new Response("Stripe ist nicht verbunden.", { status: 503 });
  let event: Stripe.Event;
  try { event = stripe().webhooks.constructEvent(await request.text(), request.headers.get("stripe-signature") ?? "", secret); }
  catch { return new Response("Ungültige Signatur", { status: 400 }); }

  const db = adminClient();
  const { data: seen } = await db.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (seen) return Response.json({ received: true });
  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await fulfil(event.data.object);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object.id);
        break;
      case "invoice.payment_failed": {
        const invoice = event.data.object;
        if (invoice.customer_email) await sendMail({ to: invoice.customer_email, key: `zahlung/${event.id}`, subject: "Deine Zahlung hat nicht geklappt", heading: "Die Abbuchung für dein Paket ist fehlgeschlagen", paragraphs: ["Deine Fahrzeuge bleiben vorerst online. Prüf bitte deine Zahlungsart, damit das so bleibt."], facts: [["Betrag", cents(invoice.amount_due)]], button: { label: "Zahlungsart prüfen", path: "/konto/abo" } });
        break;
      }
      case "charge.refunded":
      case "charge.dispute.created":
        // Rückzahlung oder Rückbuchung: Der Betreiber entscheidet, ob das Inserat offline geht.
        if (site.operator.email) await sendMail({ to: site.operator.email, key: `stripe/${event.id}`, subject: event.type === "charge.refunded" ? "Zahlung erstattet" : "Rückbuchung eröffnet", heading: "Bitte in Stripe prüfen", paragraphs: ["Entscheide, ob das zugehörige Inserat oder Paket online bleiben soll."], facts: [["Vorgang", event.data.object.id]] });
        break;
    }
  } catch (error) {
    console.error("Stripe-Webhook", event.type, error);
    return new Response("Verarbeitung fehlgeschlagen", { status: 500 }); // Stripe stellt erneut zu
  }
  await db.from("stripe_events").upsert({ id: event.id, type: event.type }, { ignoreDuplicates: true });
  return Response.json({ received: true });
}
