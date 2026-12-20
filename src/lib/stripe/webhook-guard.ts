export type WebhookClaim = "claimed" | "duplicate";

export type WebhookEventStore = {
  has(eventId: string): Promise<boolean> | boolean;
  insert(eventId: string, eventType: string): Promise<void> | void;
};

export async function claimWebhookEvent(
  store: WebhookEventStore,
  eventId: string,
  eventType: string,
): Promise<WebhookClaim> {
  if (await store.has(eventId)) return "duplicate";
  try {
    await store.insert(eventId, eventType);
  } catch {
    if (await store.has(eventId)) return "duplicate";
    throw new Error("Webhook-Event konnte nicht gespeichert werden.");
  }
  return "claimed";
}

export const DISPUTE_FEE_CENTS = 2000;
