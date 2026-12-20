"use server";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDealerSession, canManageLeads, canWriteInventory } from "@/lib/dealer/session";
import { applyColumnMapping, buildImportLogDetails, parseMobileCsv, previewStatus, type DmsProvider, type FeatureMapping } from "@/lib/dms/mobile-csv-parser";
import { syncVehicleImages } from "@/lib/dms/image-sync";
import { readZipEntries, type ZipEntry } from "@/lib/dms/zip";

const STATUS_FLOW: Record<string, string[]> = {
  draft: ["pending"],
  pending: ["draft", "active"],
  active: ["reserved", "sold", "archived"],
  reserved: ["active", "sold"],
  sold: ["archived"],
  archived: ["draft"],
};
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { Json } from "@/types/database";

function refresh() {
  revalidatePath("/haendler-dashboard", "layout");
}

export async function createDealerOrganization(formData: FormData) {
  const session = await requireDealerSession();
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  if (name.length < 2) return;
  const { error } = await session.supabase.rpc("create_dealer_organization", {
    p_name: name,
    p_slug: slug || name,
  });
  if (error) return;
  refresh();
  redirect("/haendler-dashboard");
}

export async function saveDealerVehicle(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.membership || !session.organization || !canWriteInventory(session.membership.role)) return;
  const category = String(formData.get("category") ?? "");
  if (category !== "motorhome" && category !== "caravan") return;
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const slugBase = `${session.organization.slug}-${String(formData.get("model") ?? "fahrzeug")}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const payload = {
    organization_id: session.organization.id,
    location_id: String(formData.get("location_id") ?? "") || null,
    category: category as "motorhome" | "caravan",
    offer_type: "buy" as const,
    status: "draft" as const,
    make: String(formData.get("make") ?? "") || null,
    series: String(formData.get("series") ?? "") || null,
    model: String(formData.get("model") ?? "") || null,
    title: title || "Neues Fahrzeug",
    description: String(formData.get("description") ?? "") || null,
    price_cents: euroCents(formData.get("price")),
    length_cm: num(formData.get("length_cm")),
    gvw_kg: num(formData.get("gvw_kg")),
    sleeps: num(formData.get("sleeps")),
    registration_class: category === "caravan" ? "SE" as const : "M1_SA" as const,
  };

  let vehicleId = id;
  if (id) {
    await session.supabase.from("vehicles").update(payload).eq("id", id).eq("organization_id", session.organization.id);
  } else {
    const { data } = await session.supabase
      .from("vehicles")
      .insert({ ...payload, slug: `${slugBase}-${randomUUID().slice(0, 8)}` })
      .select("id")
      .single();
    vehicleId = data?.id ?? "";
  }
  if (!vehicleId) return;

  if (category === "motorhome") {
    await session.supabase.from("motorhome_specs").upsert({
      vehicle_id: vehicleId,
      body_type: String(formData.get("body_type") ?? "") || null,
      engine_power_kw: num(formData.get("power_kw")),
      fuel_type: String(formData.get("fuel") ?? "") || null,
      transmission: String(formData.get("transmission") ?? "") || null,
      mileage_km: num(formData.get("mileage_km")),
    });
  } else {
    await session.supabase.from("caravan_specs").upsert({
      vehicle_id: vehicleId,
      caravan_type: String(formData.get("caravan_type") ?? "wohnwagen") || "wohnwagen",
      nose_weight_kg: num(formData.get("nose_weight_kg")),
      total_length_cm: num(formData.get("length_cm")),
    });
  }
  refresh();
  redirect(`/haendler-dashboard/fahrzeuge/${vehicleId}`);
}

export async function changeVehicleStatus(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.membership || !session.organization || !canWriteInventory(session.membership.role)) return;
  const next = String(formData.get("status") ?? "");
  const allowed = ["draft", "pending", "active", "reserved", "sold", "archived"];
  if (!allowed.includes(next)) return;
  const { data: current } = await session.supabase
    .from("vehicles")
    .select("status")
    .eq("id", String(formData.get("id") ?? ""))
    .eq("organization_id", session.organization.id)
    .maybeSingle();
  if (!current || !(STATUS_FLOW[current.status] ?? []).includes(next)) return;
  await session.supabase
    .from("vehicles")
    .update({
      status: next as "draft" | "pending" | "active" | "reserved" | "sold" | "archived",
      sold_at: next === "sold" ? new Date().toISOString() : null,
      published_at: next === "active" ? new Date().toISOString() : undefined,
    })
    .eq("id", String(formData.get("id") ?? ""))
    .eq("organization_id", session.organization.id);
  refresh();
}

export async function bulkVehicleAction(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.membership || !session.organization || !canWriteInventory(session.membership.role)) return;
  const ids = formData.getAll("vehicle_id").map(String).filter(Boolean);
  const action = String(formData.get("bulk") ?? "");
  for (const id of ids) {
    if (action === "price_minus_2") {
      const { data } = await session.supabase.from("vehicles").select("price_cents").eq("id", id).eq("organization_id", session.organization.id).maybeSingle();
      if (data?.price_cents != null) {
        await session.supabase.from("vehicles").update({ price_cents: Math.round(data.price_cents * 0.98) }).eq("id", id);
      }
    }
    if (action === "pause_export") {
      await session.supabase.from("vehicles").update({ export_paused: true }).eq("id", id).eq("organization_id", session.organization.id);
    }
    if (action === "top") {
      await session.supabase.from("vehicles").update({ is_top: true }).eq("id", id).eq("organization_id", session.organization.id);
    }
    if (action === "status") {
      const status = String(formData.get("status") ?? "");
      if (["draft", "pending", "active", "reserved", "sold", "archived"].includes(status)) {
        await session.supabase.from("vehicles").update({ status: status as "draft" }).eq("id", id).eq("organization_id", session.organization.id);
      }
    }
  }
  refresh();
}

export async function cloneVehicle(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.membership || !session.organization || !canWriteInventory(session.membership.role)) return;
  const { data } = await session.supabase
    .from("vehicles")
    .select("category, make, series, model, title, description, price_cents, length_cm, gvw_kg, sleeps, location_id, registration_class")
    .eq("id", String(formData.get("id") ?? ""))
    .eq("organization_id", session.organization.id)
    .maybeSingle();
  if (!data) return;
  const { data: created } = await session.supabase
    .from("vehicles")
    .insert({
      ...data,
      organization_id: session.organization.id,
      slug: `${session.organization.slug}-klon-${randomUUID().slice(0, 8)}`,
      status: "draft",
      title: `${data.title} (Klon)`,
      offer_type: "buy",
    })
    .select("id")
    .single();
  refresh();
  if (created?.id) {
    if (data.category === "motorhome") {
      const { data: specs } = await session.supabase.from("motorhome_specs").select("*").eq("vehicle_id", String(formData.get("id") ?? "")).maybeSingle();
      if (specs) await session.supabase.from("motorhome_specs").insert({ ...specs, vehicle_id: created.id });
    } else if (data.category === "caravan") {
      const { data: specs } = await session.supabase.from("caravan_specs").select("*").eq("vehicle_id", String(formData.get("id") ?? "")).maybeSingle();
      if (specs) await session.supabase.from("caravan_specs").insert({ ...specs, vehicle_id: created.id });
    }
    redirect(`/haendler-dashboard/fahrzeuge/${created.id}`);
  }
}

async function readImportUpload(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File)) return null;
  const buffer = Buffer.from(await file.arrayBuffer());
  let csv = "";
  let zipEntries: ZipEntry[] = [];
  if (file.name.toLowerCase().endsWith(".zip")) {
    zipEntries = readZipEntries(buffer);
    const csvEntry = zipEntries.find((entry) => entry.name.toLowerCase().endsWith(".csv"));
    csv = csvEntry?.data.toString("utf8") ?? "";
  } else {
    csv = buffer.toString("utf8");
  }
  const mappingRaw = String(formData.get("mapping") ?? "");
  const mapping: Record<string, string> = {};
  for (const line of mappingRaw.split(/\n/)) {
    const [from, to] = line.split("=").map((part) => part.trim());
    if (from && to) mapping[from] = to;
  }
  if (Object.keys(mapping).length > 0) csv = applyColumnMapping(csv, mapping);
  const providerRaw = String(formData.get("provider") ?? "mobile_de");
  const provider: DmsProvider = providerRaw === "syscara" || providerRaw === "caracamp" ? providerRaw : "mobile_de";
  return { csv, zipEntries, provider };
}

export async function previewDealerImport(formData: FormData) {
  const session = await requireDealerSession(["owner", "inventory", "location_manager"]);
  if (!session.organization) return { rows: [], logId: null as string | null };
  const upload = await readImportUpload(formData);
  if (!upload) return { rows: [], logId: null };
  const { data: features } = await session.supabase.from("features").select("code, applies_to, dms_mapping");
  const mappings: FeatureMapping[] = (features ?? []).map((feature) => ({
    code: feature.code,
    appliesTo: feature.applies_to,
    dmsMapping: (feature.dms_mapping ?? {}) as Record<string, string>,
  }));
  const rows = parseMobileCsv(upload.csv, mappings, upload.provider);
  const { data: existing } = await session.supabase
    .from("vehicles")
    .select("dms_external_id, price_cents, title")
    .eq("organization_id", session.organization.id);
  const byExternal = new Map((existing ?? []).map((item) => [item.dms_external_id, item]));
  return {
    logId: null,
    rows: rows.map((row) => ({
      ...row,
      preview: previewStatus(row, row.externalId && byExternal.get(row.externalId) ? {
        priceCents: byExternal.get(row.externalId)?.price_cents ?? null,
        title: byExternal.get(row.externalId)?.title ?? "",
      } : null),
    })),
  };
}

export async function commitDealerImport(formData: FormData) {
  const session = await requireDealerSession(["owner", "inventory", "location_manager"]);
  if (!session.organization) return;
  const preview = await previewDealerImport(formData);
  const upload = await readImportUpload(formData);
  const importable = preview.rows.filter((row) => row.preview !== "error" && row.category);
  let imported = 0;
  for (const row of importable) {
    const { data: existing } = await session.supabase
      .from("vehicles")
      .select("id")
      .eq("organization_id", session.organization.id)
      .eq("dms_external_id", row.externalId)
      .maybeSingle();
    const vehiclePayload = {
      organization_id: session.organization.id,
      category: row.category!,
      offer_type: "buy" as const,
      status: "draft" as const,
      make: row.make,
      model: row.model,
      title: row.title,
      description: row.description || null,
      price_cents: row.priceCents,
      length_cm: row.lengthCm,
      width_cm: row.widthCm,
      height_cm: row.heightCm,
      gvw_kg: row.gvwKg,
      sleeps: row.sleeps,
      first_registration: row.firstRegistration,
      dms_external_id: row.externalId,
      registration_class: row.category === "caravan" ? "SE" as const : "M1_SA" as const,
    };
    let vehicleId = existing?.id;
    if (vehicleId) {
      await session.supabase.from("vehicles").update(vehiclePayload).eq("id", vehicleId);
    } else {
      const { data } = await session.supabase
        .from("vehicles")
        .insert({ ...vehiclePayload, slug: `${session.organization.slug}-${row.externalId}`.toLowerCase().replace(/[^a-z0-9]+/g, "-") })
        .select("id")
        .single();
      vehicleId = data?.id;
    }
    if (!vehicleId || !row.category) continue;
    if (row.category === "motorhome") {
      await session.supabase.from("motorhome_specs").upsert({
        vehicle_id: vehicleId,
        engine_power_kw: row.powerKw,
        fuel_type: row.fuel,
        transmission: row.transmission,
        mileage_km: row.mileageKm,
      });
    } else {
      await session.supabase.from("caravan_specs").upsert({
        vehicle_id: vehicleId,
        caravan_type: "wohnwagen",
        total_length_cm: row.lengthCm,
      });
    }
    if (upload?.zipEntries.length) {
      await syncVehicleImages({
        supabase: session.supabase,
        vehicleId,
        imageNames: row.images,
        zipEntries: upload.zipEntries,
      }).catch(() => undefined);
    }
    imported += 1;
  }

  await session.supabase.from("dms_import_logs").insert({
    organization_id: session.organization.id,
    feed_id: null,
    status: preview.rows.some((row) => row.errors.length > 0) ? "completed_with_errors" : "completed",
    imported_count: imported,
    error_count: preview.rows.filter((row) => row.errors.length > 0).length,
    details: buildImportLogDetails(preview.rows) as unknown as Json,
    finished_at: new Date().toISOString(),
  });
  refresh();
}

export async function updateLeadStage(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.membership || !session.organization || !canManageLeads(session.membership.role)) return;
  const stage = String(formData.get("stage") ?? "");
  const allowed = ["new", "in_progress", "viewing_video", "offer", "won", "lost"];
  if (!allowed.includes(stage)) return;
  await session.supabase
    .from("leads")
    .update({
      stage: stage as "new",
      assigned_to: String(formData.get("assigned_to") ?? "") || null,
    })
    .eq("id", String(formData.get("id") ?? ""))
    .eq("organization_id", session.organization.id);
  refresh();
}

export async function replyToLead(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.membership || !session.organization || !canManageLeads(session.membership.role)) return;
  const leadId = String(formData.get("lead_id") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  const { data: lead } = await session.supabase.from("leads").select("id, created_at, first_reply_at, vehicle_id").eq("id", leadId).eq("organization_id", session.organization.id).maybeSingle();
  if (!lead) return;
  let conversationId = String(formData.get("conversation_id") ?? "");
  if (!conversationId) {
    const { data: conversation } = await session.supabase
      .from("conversations")
      .insert({
        organization_id: session.organization.id,
        lead_id: lead.id,
        vehicle_id: lead.vehicle_id,
      })
      .select("id")
      .single();
    conversationId = conversation?.id ?? "";
  }
  if (!conversationId) return;
  await session.supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_user_id: session.userId,
    body,
  });
  if (!lead.first_reply_at) {
    const minutes = Math.max(1, Math.round((Date.now() - new Date(lead.created_at).getTime()) / 60000));
    await session.supabase.from("leads").update({ first_reply_at: new Date().toISOString(), stage: "in_progress" }).eq("id", lead.id);
    const previous = session.organization.avg_response_minutes;
    const nextAvg = previous == null ? minutes : Math.round((previous + minutes) / 2);
    const service = createServiceSupabaseClient();
    if (service) {
      await service.from("organizations").update({ avg_response_minutes: nextAvg }).eq("id", session.organization.id);
    }
  }
  const webhook = typeof session.organization.crm_settings === "object" && session.organization.crm_settings && "webhook_url" in session.organization.crm_settings
    ? String((session.organization.crm_settings as { webhook_url?: string }).webhook_url ?? "")
    : "";
  if (webhook.startsWith("https://")) {
    await fetch(webhook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lead_id: lead.id, body }) }).catch(() => undefined);
  }
  refresh();
}

export async function saveLeadNote(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.organization) return;
  const id = String(formData.get("id") ?? "");
  const { data: lead } = await session.supabase.from("leads").select("payload").eq("id", id).eq("organization_id", session.organization.id).maybeSingle();
  const payload = { ...((lead?.payload ?? {}) as Record<string, unknown>), internal_note: String(formData.get("note") ?? "").slice(0, 1000) };
  await session.supabase.from("leads").update({ payload: payload as Json }).eq("id", id).eq("organization_id", session.organization.id);
  refresh();
}

export async function decideAppointment(formData: FormData) {
  const session = await requireDealerSession();
  if (!session.organization) return;
  const status = String(formData.get("status") ?? "");
  if (status !== "confirmed" && status !== "cancelled") return;
  await session.supabase.from("appointments").update({ status }).eq("id", String(formData.get("id") ?? "")).eq("organization_id", session.organization.id);
  refresh();
}

export async function saveLocationHours(formData: FormData) {
  const session = await requireDealerSession(["owner", "location_manager"]);
  if (!session.organization) return;
  await session.supabase.from("locations").update({
    sales_hours: { text: String(formData.get("sales_hours") ?? "") },
    workshop_hours: { text: String(formData.get("workshop_hours") ?? "") },
  }).eq("id", String(formData.get("id") ?? "")).eq("organization_id", session.organization.id);
  refresh();
}

export async function saveDealerProfile(formData: FormData) {
  const session = await requireDealerSession(["owner"]);
  if (!session.organization) return;
  await session.supabase.from("organizations").update({
    imprint_text: String(formData.get("imprint_text") ?? "") || null,
    terms_url: String(formData.get("terms_url") ?? "") || null,
    privacy_url: String(formData.get("privacy_url") ?? "") || null,
    withdrawal_url: String(formData.get("withdrawal_url") ?? "") || null,
    vat_id: String(formData.get("vat_id") ?? "") || null,
    trade_register: String(formData.get("trade_register") ?? "") || null,
    crm_settings: {
      autoresponder: String(formData.get("autoresponder") ?? ""),
      snippets: String(formData.get("snippets") ?? ""),
      webhook_url: String(formData.get("webhook_url") ?? ""),
    },
  }).eq("id", session.organization.id);
  refresh();
}

export async function saveLocation(formData: FormData) {
  const session = await requireDealerSession(["owner", "location_manager"]);
  if (!session.organization) return;
  await session.supabase.from("locations").insert({
    organization_id: session.organization.id,
    name: String(formData.get("name") ?? "Filiale"),
    store_code: String(formData.get("store_code") ?? "FIL"),
    city: String(formData.get("city") ?? "Ort"),
    street: String(formData.get("street") ?? "") || null,
    postal_code: String(formData.get("postal_code") ?? "") || null,
  });
  refresh();
}

export async function replyToReview(formData: FormData) {
  const session = await requireDealerSession(["owner", "location_manager", "sales"]);
  if (!session.organization) return;
  await session.supabase.from("reviews").update({ dealer_reply: String(formData.get("reply") ?? "").slice(0, 1000) }).eq("id", String(formData.get("id") ?? "")).eq("organization_id", session.organization.id);
  refresh();
}

export async function inviteMember(formData: FormData) {
  const session = await requireDealerSession(["owner"]);
  if (!session.organization) return;
  const token = randomBytes(16).toString("hex");
  await session.supabase.from("organization_invitations").insert({
    organization_id: session.organization.id,
    email: String(formData.get("email") ?? "").toLowerCase(),
    role: String(formData.get("role") ?? "viewer") as "viewer",
    token,
  });
  refresh();
  redirect(`/haendler-dashboard/team?einladung=${token}`);
}

export async function acceptInvitation(formData: FormData) {
  const session = await requireDealerSession();
  const token = String(formData.get("token") ?? "");
  const service = createServiceSupabaseClient();
  if (!service || !session.email) return;
  const { data: invite } = await service.from("organization_invitations").select("*").eq("token", token).is("accepted_at", null).maybeSingle();
  if (!invite || invite.email !== session.email.toLowerCase()) return;
  await service.from("organization_members").insert({
    organization_id: invite.organization_id,
    user_id: session.userId,
    role: invite.role,
    location_ids: invite.location_ids,
  });
  await service.from("organization_invitations").update({ accepted_at: new Date().toISOString() }).eq("id", invite.id);
  redirect("/haendler-dashboard");
}

export async function assignMemberLocations(formData: FormData) {
  const session = await requireDealerSession(["owner"]);
  if (!session.organization) return;
  const locationIds = formData.getAll("location_id").map(String).filter(Boolean);
  await session.supabase.from("organization_members").update({ location_ids: locationIds }).eq("id", String(formData.get("id") ?? "")).eq("organization_id", session.organization.id);
  refresh();
}

export async function updateMemberRole(formData: FormData) {
  const session = await requireDealerSession(["owner"]);
  if (!session.organization) return;
  await session.supabase.from("organization_members").update({
    role: String(formData.get("role") ?? "viewer") as "viewer",
  }).eq("id", String(formData.get("id") ?? "")).eq("organization_id", session.organization.id);
  refresh();
}

export async function removeMember(formData: FormData) {
  const session = await requireDealerSession(["owner"]);
  if (!session.organization) return;
  await session.supabase.from("organization_members").delete().eq("id", String(formData.get("id") ?? "")).eq("organization_id", session.organization.id);
  refresh();
}

export async function createDealerApiKey(formData: FormData) {
  const session = await requireDealerSession(["owner"]);
  if (!session.organization) return;
  const key = `cv_${randomBytes(18).toString("hex")}`;
  const keyHash = createHash("sha256").update(key).digest("hex");
  await session.supabase.from("dealer_api_keys").insert({
    organization_id: session.organization.id,
    name: String(formData.get("name") ?? "CRM"),
    key_hash: keyHash,
  });
  refresh();
  redirect(`/haendler-dashboard/team?schluessel=${key}`);
}

export async function saveDmsFeed(formData: FormData) {
  const session = await requireDealerSession(["owner", "inventory"]);
  if (!session.organization) return;
  await session.supabase.from("dms_feeds").insert({
    organization_id: session.organization.id,
    provider: String(formData.get("provider") ?? "custom"),
    endpoint_url: String(formData.get("endpoint_url") ?? "") || null,
    sync_mode: String(formData.get("sync_mode") ?? "manual"),
    sftp_host: String(formData.get("sftp_host") ?? "") || null,
    sftp_path: String(formData.get("sftp_path") ?? "") || null,
    webhook_url: String(formData.get("webhook_url") ?? "") || null,
    is_active: true,
  });
  refresh();
}

function num(value: FormDataEntryValue | null) {
  if (value == null || String(value).trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function euroCents(value: FormDataEntryValue | null) {
  const parsed = num(value);
  return parsed == null ? null : Math.round(parsed * 100);
}
