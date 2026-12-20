import { describe, expect, it } from "vitest";
import Stripe from "stripe";
import { claimWebhookEvent } from "@/lib/stripe/webhook-guard";

describe("Stripe-Webhook", () => {
  it("erkennt eine doppelte Event-Zustellung", async () => {
    const seen = new Set<string>();
    const store = {
      has: (eventId: string) => seen.has(eventId),
      insert: (eventId: string) => {
        seen.add(eventId);
      },
    };
    expect(await claimWebhookEvent(store, "evt_1", "invoice.paid")).toBe("claimed");
    expect(await claimWebhookEvent(store, "evt_1", "invoice.paid")).toBe("duplicate");
  });

  it("prüft die Stripe-Signatur", () => {
    const stripe = new Stripe("sk_test_placeholder");
    const payload = JSON.stringify({ id: "evt_sig", object: "event", type: "invoice.paid" });
    const secret = "whsec_test_secret";
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    const event = stripe.webhooks.constructEvent(payload, header, secret);
    expect(event.id).toBe("evt_sig");
    expect(() => stripe.webhooks.constructEvent(payload, header, "whsec_other")).toThrow();
  });
});
