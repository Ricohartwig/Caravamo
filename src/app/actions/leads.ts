"use server";

import { z } from "zod";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { verifyTurnstileToken } from "@/lib/turnstile";
import type { ActionState } from "@/app/actions/legal";

export type LeadActionState = ActionState & { phone?: string };

const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < 10 * 60 * 1000);
  if (recent.length >= 8) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

const leadSchema = z.object({
  vehicleId: z.string().uuid(),
  organizationId: z.string().uuid(),
  channel: z.enum(["message", "callback", "viewing", "trade_in", "phone"]),
  name: z.string().trim().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().trim().min(5).optional(),
  message: z.string().trim().max(2000).optional(),
  turnstileToken: z.string().optional(),
});

export async function submitVehicleLead(
  _prev: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  const parsed = leadSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    organizationId: formData.get("organizationId"),
    channel: formData.get("channel"),
    name: formData.get("name") || undefined,
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    message: formData.get("message") || undefined,
    turnstileToken: formData.get("cf-turnstile-response") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: "Bitte die Pflichtangaben prüfen." };
  }
  if (parsed.data.channel !== "phone" && !parsed.data.email) {
    return { ok: false, message: "Bitte eine E-Mail-Adresse angeben." };
  }
  if (rateLimited(`${parsed.data.vehicleId}:${parsed.data.channel}`)) {
    return { ok: false, message: "Zu viele Anfragen. Bitte später erneut versuchen." };
  }

  const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken);
  if (!turnstile.ok) {
    return { ok: false, message: turnstile.message ?? "Sicherheitsprüfung fehlgeschlagen." };
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return { ok: false, message: "Anfragen sind in dieser Umgebung noch nicht angebunden." };
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, status, organization_id, location_id")
    .eq("id", parsed.data.vehicleId)
    .maybeSingle();
  if (!vehicle || vehicle.organization_id !== parsed.data.organizationId) {
    return { ok: false, message: "Fahrzeug nicht gefunden." };
  }
  if (vehicle.status === "sold") {
    return { ok: false, message: "Dieses Fahrzeug ist verkauft." };
  }

  const { error } = await supabase.from("leads").insert({
    vehicle_id: parsed.data.vehicleId,
    organization_id: parsed.data.organizationId,
    channel: parsed.data.channel,
    payload: {
      name: parsed.data.name ?? null,
      email: parsed.data.email ?? null,
      phone: parsed.data.phone ?? null,
      message: parsed.data.message ?? null,
      turnstile_skipped: turnstile.skipped,
    },
  });

  if (error) {
    return { ok: false, message: "Die Anfrage konnte nicht gespeichert werden." };
  }

  await supabase.rpc("record_listing_event", {
    p_vehicle_id: parsed.data.vehicleId,
    p_event_type: "lead",
  });

  const { data: organization } = await supabase
    .from("organizations")
    .select("crm_settings")
    .eq("id", parsed.data.organizationId)
    .maybeSingle();
  const autoresponder =
    organization?.crm_settings && typeof organization.crm_settings === "object" && "autoresponder" in organization.crm_settings
      ? String((organization.crm_settings as { autoresponder?: string }).autoresponder ?? "")
      : "";
  const hour = new Date().getHours();
  if (autoresponder && (hour < 9 || hour >= 18)) {
    return { ok: true, message: autoresponder };
  }

  if (parsed.data.channel === "phone" && vehicle.location_id) {
    const { data: location } = await supabase
      .from("locations")
      .select("phone")
      .eq("id", vehicle.location_id)
      .maybeSingle();
    return {
      ok: true,
      message: location?.phone
        ? "Telefonnummer freigeschaltet."
        : "Für diesen Standort ist keine Telefonnummer hinterlegt.",
      phone: location?.phone ?? undefined,
    };
  }

  return { ok: true, message: "Danke. Die Anfrage ist eingegangen." };
}
