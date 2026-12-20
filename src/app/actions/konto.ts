"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireKontoSession } from "@/lib/konto/session";
import { parseSearchParams, filtersToJson } from "@/lib/search/schema";
import type { Json } from "@/types/database";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { LICENSE_CLASSES } from "@/lib/konto/labels";

function refreshKonto() {
  revalidatePath("/konto", "layout");
}

export async function updateSavedVehicle(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const id = String(formData.get("id") ?? "");
  const stars = Number(formData.get("stars") ?? 0);
  await supabase
    .from("saved_vehicles")
    .update({
      note: String(formData.get("note") ?? "").slice(0, 500) || null,
      folder: String(formData.get("folder") ?? "").slice(0, 80) || null,
      stars: Number.isFinite(stars) ? Math.min(5, Math.max(0, stars)) : null,
    })
    .eq("id", id)
    .eq("user_id", userId);
  refreshKonto();
}

export async function removeSavedVehicle(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  await supabase
    .from("saved_vehicles")
    .delete()
    .eq("id", String(formData.get("id") ?? ""))
    .eq("user_id", userId);
  refreshKonto();
}

export async function syncLocalMerkliste(vehicleIds: string[]) {
  const { supabase, userId } = await requireKontoSession();
  const ids = vehicleIds.filter((id) => z.string().uuid().safeParse(id).success).slice(0, 40);
  for (const vehicleId of ids) {
    await supabase.from("saved_vehicles").upsert(
      { user_id: userId, vehicle_id: vehicleId },
      { onConflict: "user_id,vehicle_id" },
    );
  }
  refreshKonto();
}

export async function saveSearchAlert(formData: FormData) {
  const { supabase, userId, email } = await requireKontoSession();
  const query = String(formData.get("query") ?? "");
  const params = Object.fromEntries(new URLSearchParams(query.startsWith("?") ? query.slice(1) : query));
  const filters = parseSearchParams(params);
  const token = randomUUID();
  const channels = [
    formData.get("email") === "on" ? "email" : null,
    formData.get("push") === "on" ? "web_push" : null,
  ].filter((item): item is string => Boolean(item));
  await supabase.from("saved_searches").insert({
    user_id: userId,
    name: String(formData.get("name") ?? "Suchauftrag").slice(0, 80),
    filters: filtersToJson(filters) as Json,
    frequency: String(formData.get("frequency") ?? "taeglich"),
    channels,
    confirm_token: token,
    confirmed_at: null,
  });
  void email;
  refreshKonto();
}

export async function updateSearchAlert(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const channels = [
    formData.get("email") === "on" ? "email" : null,
    formData.get("push") === "on" ? "web_push" : null,
  ].filter((item): item is string => Boolean(item));
  await supabase
    .from("saved_searches")
    .update({
      name: String(formData.get("name") ?? "").slice(0, 80),
      frequency: String(formData.get("frequency") ?? "pausiert"),
      channels,
    })
    .eq("id", String(formData.get("id") ?? ""))
    .eq("user_id", userId);
  refreshKonto();
}

export async function deleteSearchAlert(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  await supabase.from("saved_searches").delete().eq("id", String(formData.get("id") ?? "")).eq("user_id", userId);
  refreshKonto();
}

export async function saveGarageProfile(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const licenses = LICENSE_CLASSES.filter((item) => formData.get(`license_${item}`) === "on");
  await supabase.from("profiles").update({
    display_name: String(formData.get("display_name") ?? "").slice(0, 80) || null,
    license_classes: [...licenses],
    household_adults: Number(formData.get("adults") ?? 2),
    household_kids: Number(formData.get("kids") ?? 0),
    has_pet: formData.get("pet") === "on",
    target_luggage_kg: Number(formData.get("luggage") ?? 40),
  }).eq("id", userId);

  const garageId = String(formData.get("garage_id") ?? "");
  const garage = {
    user_id: userId,
    name: String(formData.get("garage_name") ?? "Zugfahrzeug").slice(0, 80),
    tow_capacity_braked_kg: numOrNull(formData.get("tow_braked")),
    tow_capacity_unbraked_kg: numOrNull(formData.get("tow_unbraked")),
    max_weight_kg: numOrNull(formData.get("zgg")),
    curb_weight_kg: numOrNull(formData.get("curb")),
    nose_weight_kg: numOrNull(formData.get("nose")),
    gross_train_weight_kg: numOrNull(formData.get("train")),
  };
  if (garageId) {
    await supabase.from("user_garages").update(garage).eq("id", garageId).eq("user_id", userId);
  } else {
    await supabase.from("user_garages").insert(garage);
  }

  const scenarioName = String(formData.get("scenario_name") ?? "").trim();
  if (scenarioName) {
    await supabase.from("financing_scenarios").insert({
      user_id: userId,
      name: scenarioName.slice(0, 80),
      price_cents: euroToCents(formData.get("scenario_price")),
      down_payment_cents: euroToCents(formData.get("scenario_down")),
      term_months: numOrNull(formData.get("scenario_term")),
      annual_rate_bps: numOrNull(formData.get("scenario_rate")),
      monthly_rate_cents: euroToCents(formData.get("scenario_monthly")),
    });
  }
  refreshKonto();
}

export async function updateAppointment(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const status = String(formData.get("status") ?? "");
  const startsAt = String(formData.get("starts_at") ?? "");
  const patch: { status?: string; starts_at?: string } = {};
  if (status === "cancelled" || status === "requested") patch.status = status;
  if (startsAt) {
    patch.starts_at = new Date(startsAt).toISOString();
    patch.status = "rescheduled";
  }
  await supabase.from("appointments").update(patch).eq("id", String(formData.get("id") ?? "")).eq("user_id", userId);
  refreshKonto();
}

export async function submitReview(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const leadId = String(formData.get("lead_id") ?? "");
  const { data: lead } = await supabase
    .from("leads")
    .select("id, organization_id, user_id")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!lead) return;
  await supabase.from("reviews").insert({
    organization_id: lead.organization_id,
    user_id: userId,
    lead_id: lead.id,
    rating: Math.min(5, Math.max(1, Number(formData.get("rating") ?? 5))),
    comment: String(formData.get("comment") ?? "").slice(0, 1000) || null,
    status: "pending",
  });
  refreshKonto();
}

export async function sendChatMessage(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const conversationId = String(formData.get("conversation_id") ?? "");
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  if (!body) return;
  await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_user_id: userId,
    body,
  });
  const service = createServiceSupabaseClient();
  if (service) {
    await service.from("email_logs").insert({
      user_id: userId,
      template_key: "chat_bridge_stub",
      recipient: "dealer-bridge",
      status: "queued",
      provider_id: conversationId,
    });
  }
  refreshKonto();
}

export async function markConversationRead(conversationId: string) {
  const { supabase, userId } = await requireKontoSession();
  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_user_id", userId)
    .is("read_at", null);
}

export async function blockChatUser(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const blocked = String(formData.get("blocked_user_id") ?? "");
  if (!z.string().uuid().safeParse(blocked).success || blocked === userId) return;
  await supabase.from("user_blocks").insert({ blocker_id: userId, blocked_user_id: blocked });
  refreshKonto();
}

export async function reportConversation(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const conversationId = String(formData.get("conversation_id") ?? "");
  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, organization_id, vehicle_id")
    .eq("id", conversationId)
    .maybeSingle();
  if (!conversation) return;
  const service = createServiceSupabaseClient();
  if (!service) return;
  const reason = String(formData.get("reason") ?? "DSA Art. 16").slice(0, 200);
  await service.from("moderation_reports").insert({
    reporter_user_id: userId,
    organization_id: conversation.organization_id,
    vehicle_id: conversation.vehicle_id,
    reason,
    details: String(formData.get("details") ?? "Meldung aus dem Nachrichten-Center").slice(0, 2000),
    status: "open",
  });
  await service.from("dsa_tickets").insert({
    reporter_user_id: userId,
    organization_id: conversation.organization_id,
    vehicle_id: conversation.vehicle_id,
    article: "16",
    status: "open",
    payload: { conversation_id: conversationId, reason },
  });
  refreshKonto();
}

export async function saveAccountSettings(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  await supabase.from("profiles").update({
    display_name: String(formData.get("display_name") ?? "").slice(0, 80) || null,
    phone: String(formData.get("phone") ?? "").slice(0, 40) || null,
    street: String(formData.get("street") ?? "").slice(0, 120) || null,
    postal_code: String(formData.get("postal_code") ?? "").slice(0, 12) || null,
    city: String(formData.get("city") ?? "").slice(0, 80) || null,
    notification_prefs: {
      search_email: formData.get("search_email") === "on",
      search_push: formData.get("search_push") === "on",
      chat_email: formData.get("chat_email") === "on",
      appointment_email: formData.get("appointment_email") === "on",
    },
  }).eq("id", userId);
  refreshKonto();
}

export async function startNewsletterDoi() {
  const { supabase, userId, email } = await requireKontoSession();
  if (!email) return { ok: false, message: "Keine E-Mail am Konto." };
  const service = createServiceSupabaseClient();
  if (!service) return { ok: false, message: "Newsletter ist nicht angebunden." };
  const token = randomUUID();
  await service.from("newsletter_subscriptions").upsert({
    email: email.toLowerCase(),
    status: "pending",
    confirm_token: token,
    consent_text: "Newsletter über Mein Caravamo, Double-Opt-In.",
    consented_at: new Date().toISOString(),
  }, { onConflict: "email" });
  await supabase.from("profiles").update({ newsletter_doi_at: null }).eq("id", userId);
  refreshKonto();
  return {
    ok: true,
    message: process.env.RESEND_API_KEY
      ? "Bitte bestätige den Newsletter über den Link in der E-Mail."
      : `Bitte bestätige den Newsletter: /newsletter/bestaetigen?token=${token}`,
  };
}

export async function exportGdprJson() {
  const { supabase, userId, email } = await requireKontoSession();
  const [profile, garage, saved, searches, leads, conversations, appointments, reviews, gdpr] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("user_garages").select("*").eq("user_id", userId),
    supabase.from("saved_vehicles").select("*").eq("user_id", userId),
    supabase.from("saved_searches").select("*").eq("user_id", userId),
    supabase.from("leads").select("*").eq("user_id", userId),
    supabase.from("conversations").select("*").eq("buyer_user_id", userId),
    supabase.from("appointments").select("*").eq("user_id", userId),
    supabase.from("reviews").select("*").eq("user_id", userId),
    supabase.from("gdpr_requests").select("*").eq("user_id", userId),
  ]);
  await supabase.from("gdpr_requests").insert({
    user_id: userId,
    request_type: "portability",
    status: "completed",
    completed_at: new Date().toISOString(),
    payload: { format: "json" },
  });
  refreshKonto();
  return {
    exported_at: new Date().toISOString(),
    email,
    profile: profile.data,
    garages: garage.data ?? [],
    saved_vehicles: saved.data ?? [],
    saved_searches: searches.data ?? [],
    leads: leads.data ?? [],
    conversations: conversations.data ?? [],
    appointments: appointments.data ?? [],
    reviews: reviews.data ?? [],
    gdpr_requests: gdpr.data ?? [],
  };
}

export async function requestAccountDeletion(formData: FormData) {
  const { supabase, userId } = await requireKontoSession();
  const hard = formData.get("hard") === "on";
  await supabase.from("gdpr_requests").insert({
    user_id: userId,
    request_type: "erasure",
    status: hard ? "open" : "completed",
    payload: { mode: hard ? "hard" : "soft" },
    completed_at: hard ? null : new Date().toISOString(),
  });
  await supabase.from("profiles").update({
    deleted_at: new Date().toISOString(),
    display_name: "Gelöschtes Konto",
    phone: null,
    street: null,
  }).eq("id", userId);
  if (hard) {
    const service = createServiceSupabaseClient();
    if (service) {
      await service.auth.admin.deleteUser(userId);
    }
  }
  const { signOut } = await import("@/app/actions/auth");
  await signOut();
}

function numOrNull(value: FormDataEntryValue | null) {
  if (value == null || String(value).trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function euroToCents(value: FormDataEntryValue | null) {
  const parsed = numOrNull(value);
  return parsed == null ? null : Math.round(parsed * 100);
}
