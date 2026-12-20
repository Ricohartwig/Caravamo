import { claimWebhookEvent } from "@/lib/stripe/webhook-guard";
import { processStripeEvent } from "@/lib/stripe/process-event";
import { getStripe } from "@/lib/stripe/client";
import { getServerEnv } from "@/lib/env";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = getServerEnv().STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!stripe || !secret || !signature) {
    return Response.json({ error: "Webhook nicht konfiguriert." }, { status: 400 });
  }

  const payload = await request.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return Response.json({ error: "Signatur ungültig." }, { status: 400 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) return Response.json({ error: "Service-Client fehlt." }, { status: 503 });

  const { data: existing } = await supabase
    .from("stripe_webhook_events")
    .select("event_id, processed_at")
    .eq("event_id", event.id)
    .maybeSingle();

  if (existing?.processed_at) {
    return Response.json({ received: true, duplicate: true });
  }

  if (!existing) {
    const claim = await claimWebhookEvent(
      {
        has: async (eventId) => {
          const { data } = await supabase.from("stripe_webhook_events").select("event_id").eq("event_id", eventId).maybeSingle();
          return Boolean(data);
        },
        insert: async (eventId, eventType) => {
          const { error } = await supabase.from("stripe_webhook_events").insert({
            event_id: eventId,
            event_type: eventType,
            payload: event as unknown as never,
          });
          if (error?.code === "23505") return;
          if (error) throw error;
        },
      },
      event.id,
      event.type,
    );

    if (claim === "duplicate") {
      const { data: raced } = await supabase
        .from("stripe_webhook_events")
        .select("processed_at")
        .eq("event_id", event.id)
        .maybeSingle();
      if (raced?.processed_at) {
        return Response.json({ received: true, duplicate: true });
      }
    }
  }

  await processStripeEvent(supabase, event);
  await supabase.from("stripe_webhook_events").update({ processed_at: new Date().toISOString() }).eq("event_id", event.id);
  return Response.json({ received: true });
}
