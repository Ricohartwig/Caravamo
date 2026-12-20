"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdminSession, writeAuditLog } from "@/lib/admin/session";
import { scoreListingFraud } from "@/lib/admin/fraud";
import { archiveEInvoice } from "@/lib/einvoice/pipeline";
import { decideReverseCharge } from "@/lib/stripe/reverse-charge";
import { processStripeEvent } from "@/lib/stripe/process-event";
import { syncTariffPlansWithStripe } from "@/lib/stripe/sync-tariffs";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { Json } from "@/types/database";
import type Stripe from "stripe";

function refresh() {
  revalidatePath("/admin", "layout");
}

export async function moderateVehicle(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "moderator"]);
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  const reason = String(formData.get("reason") ?? "Moderation");
  const status = action === "approve" ? "active" : action === "pause" ? "archived" : action === "correct" ? "pending" : null;
  if (action === "delete") {
    await session.supabase.from("vehicles").update({ status: "archived" }).eq("id", id);
  } else if (status) {
    await session.supabase.from("vehicles").update({ status }).eq("id", id);
  }
  await writeAuditLog({ actorUserId: session.userId, action: `moderation.${action}`, entityType: "vehicle", entityId: id, payload: { reason } });
  refresh();
}

export async function refreshFraudScore(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "moderator"]);
  const id = String(formData.get("id") ?? "");
  const { data: vehicle } = await session.supabase.from("vehicles").select("id, price_cents, series, organization_id, seller_user_id").eq("id", id).maybeSingle();
  if (!vehicle) return;
  const { data: peers } = await session.supabase.from("vehicles").select("price_cents").eq("series", vehicle.series ?? "").not("price_cents", "is", null);
  const prices = (peers ?? []).map((peer) => peer.price_cents).filter((value): value is number => value != null);
  const average = prices.length ? Math.round(prices.reduce((sum, value) => sum + value, 0) / prices.length) : null;
  const { data: media } = await session.supabase.from("vehicle_media").select("phash, vehicle_id").eq("vehicle_id", id);
  const hashes = (media ?? []).map((item) => item.phash).filter((value): value is string => Boolean(value));
  let duplicate = false;
  if (hashes.length) {
    const { data: others } = await session.supabase.from("vehicle_media").select("vehicle_id, phash").in("phash", hashes).neq("vehicle_id", id);
    const otherIds = [...new Set((others ?? []).map((item) => item.vehicle_id))];
    if (otherIds.length) {
      const { data: otherVehicles } = await session.supabase.from("vehicles").select("id, organization_id, seller_user_id").in("id", otherIds);
      duplicate = (otherVehicles ?? []).some(
        (other) => other.organization_id !== vehicle.organization_id || other.seller_user_id !== vehicle.seller_user_id,
      );
    }
  }
  const scored = scoreListingFraud({
    priceCents: vehicle.price_cents,
    seriesAverageCents: average,
    duplicatePhashOtherAccount: duplicate,
    foreignIp: false,
    contactInPhoto: false,
  });
  await session.supabase.from("vehicles").update({ fraud_risk_score: scored.score }).eq("id", id);
  await writeAuditLog({ actorUserId: session.userId, action: "moderation.score", entityType: "vehicle", entityId: id, payload: scored });
  refresh();
}

export async function reviewDealer(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "support"]);
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (action === "verify") await session.supabase.from("organizations").update({ kybc_status: "verified", vies_checked_at: new Date().toISOString() }).eq("id", id);
  if (action === "badge") await session.supabase.from("organizations").update({ trust_badge: "trusted" }).eq("id", id);
  if (action === "unbadge") await session.supabase.from("organizations").update({ trust_badge: null }).eq("id", id);
  if (action === "freeze") await session.supabase.from("organizations").update({ is_frozen: true }).eq("id", id);
  if (action === "unfreeze") await session.supabase.from("organizations").update({ is_frozen: false }).eq("id", id);
  await writeAuditLog({ actorUserId: session.userId, action: `dealer.${action}`, entityType: "organization", entityId: id, organizationId: id });
  refresh();
}

export async function startImpersonation(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "support"]);
  const organizationId = String(formData.get("organization_id") ?? "");
  const reason = String(formData.get("ticket_reason") ?? "").trim();
  if (reason.length < 8) return;
  const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  const { data } = await session.supabase
    .from("impersonation_sessions")
    .insert({
      admin_user_id: session.userId,
      organization_id: organizationId,
      ticket_reason: reason,
      expires_at: expires,
    })
    .select("id")
    .single();
  await writeAuditLog({
    actorUserId: session.userId,
    action: "impersonation.start",
    entityType: "organization",
    entityId: organizationId,
    organizationId,
    payload: { reason, expires },
  });
  if (data?.id) {
    const store = await cookies();
    store.set("caravamo_impersonation", data.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 60 });
  }
  redirect("/haendler-dashboard");
}

export async function setUserBlocked(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "support"]);
  const userId = String(formData.get("user_id") ?? "");
  await session.supabase.from("user_blocks").insert({ blocker_id: session.userId, blocked_user_id: userId });
  await writeAuditLog({ actorUserId: session.userId, action: "user.block", entityType: "profile", entityId: userId });
  refresh();
}

export async function setPlatformRole(formData: FormData) {
  const session = await requireAdminSession(["super_admin"]);
  const userId = String(formData.get("user_id") ?? "");
  const role = String(formData.get("role") ?? "");
  const allowed = ["super_admin", "moderator", "finance", "support", "content_seo"];
  if (!allowed.includes(role)) return;
  await session.supabase.from("profiles").update({ platform_role: role as "support" }).eq("id", userId);
  await writeAuditLog({ actorUserId: session.userId, action: "user.role", entityType: "profile", entityId: userId, payload: { role } });
  refresh();
}

export async function moderateReview(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "moderator"]);
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "published");
  const { data: review } = await session.supabase.from("reviews").select("lead_id").eq("id", id).maybeSingle();
  if (status === "published" && !review?.lead_id) return;
  await session.supabase.from("reviews").update({ status }).eq("id", id);
  await writeAuditLog({ actorUserId: session.userId, action: "review.moderate", entityType: "review", entityId: id, payload: { status } });
  refresh();
}

export async function closeGdprRequest(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "support"]);
  const id = String(formData.get("id") ?? "");
  await session.supabase.from("gdpr_requests").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", id);
  await writeAuditLog({ actorUserId: session.userId, action: "gdpr.complete", entityType: "gdpr_request", entityId: id });
  refresh();
}

export async function decideDsaTicket(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "moderator"]);
  const id = String(formData.get("id") ?? "");
  const reason = String(formData.get("decision_reason") ?? "").trim();
  if (reason.length < 8) return;
  await session.supabase.from("dsa_tickets").update({
    status: "decided",
    decision_reason: reason,
    human_reviewer_id: session.userId,
    payload: { decision_email: "begruendet", decided_at: new Date().toISOString() },
  }).eq("id", id);
  await writeAuditLog({ actorUserId: session.userId, action: "dsa.decide", entityType: "dsa_ticket", entityId: id, payload: { reason } });
  refresh();
}

export async function saveTariffPlan(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "finance"]);
  const id = String(formData.get("id") ?? "");
  await session.supabase.from("tariff_plans").update({
    name: String(formData.get("name") ?? ""),
    monthly_price_cents: Number(formData.get("monthly_price_cents") ?? 0),
    listing_quota: Number(formData.get("listing_quota") ?? 0),
    stripe_price_id: String(formData.get("stripe_price_id") ?? "") || null,
    is_active: String(formData.get("is_active") ?? "") === "on",
  }).eq("id", id);
  await writeAuditLog({ actorUserId: session.userId, action: "tariff.update", entityType: "tariff_plan", entityId: id });
  refresh();
}

export async function savePromoCode(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "finance"]);
  await session.supabase.from("promo_codes").insert({
    code: String(formData.get("code") ?? "").toUpperCase(),
    percent_off: Number(formData.get("percent_off") ?? 0) || null,
    is_active: true,
  });
  await writeAuditLog({ actorUserId: session.userId, action: "promo.create", entityType: "promo_code" });
  refresh();
}

export async function retryEInvoice(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "finance"]);
  const id = String(formData.get("id") ?? "");
  const { data: einvoice } = await session.supabase.from("e_invoices").select("id, invoice_id, organization_id").eq("id", id).maybeSingle();
  if (!einvoice) return;
  const [{ data: invoice }, { data: organization }, { data: location }] = await Promise.all([
    session.supabase.from("invoices").select("id, amount_cents, stripe_invoice_id").eq("id", einvoice.invoice_id).maybeSingle(),
    session.supabase.from("organizations").select("name, vat_id, vies_checked_at").eq("id", einvoice.organization_id).maybeSingle(),
    session.supabase.from("locations").select("country").eq("organization_id", einvoice.organization_id).limit(1).maybeSingle(),
  ]);
  const gross = invoice?.amount_cents ?? 0;
  const tax = decideReverseCharge({
    sellerCountry: "DE",
    buyerCountry: location?.country ?? "DE",
    vatId: organization?.vat_id ?? null,
    viesValid: Boolean(organization?.vies_checked_at),
  });
  const net = tax.reverseCharge ? gross : Math.round(gross / 1.19);
  await archiveEInvoice(session.supabase, {
    organizationId: einvoice.organization_id,
    invoiceId: einvoice.invoice_id,
    document: {
      invoiceNumber: invoice?.stripe_invoice_id ?? einvoice.invoice_id,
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
  await writeAuditLog({ actorUserId: session.userId, action: "einvoice.retry", entityType: "e_invoice", entityId: id });
  refresh();
}

export async function saveTaxonomyModel(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  await session.supabase.from("makes_models").insert({
    category: String(formData.get("category") ?? "motorhome") as "motorhome",
    make: String(formData.get("make") ?? ""),
    series: String(formData.get("series") ?? "") || null,
    model: String(formData.get("model") ?? ""),
  });
  await writeAuditLog({ actorUserId: session.userId, action: "taxonomy.create", entityType: "makes_models" });
  refresh();
}

export async function saveCmsPage(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  await session.supabase.from("cms_pages").upsert({
    slug: String(formData.get("slug") ?? ""),
    title: String(formData.get("title") ?? ""),
    body: String(formData.get("body") ?? ""),
    author_name: String(formData.get("author_name") ?? "") || null,
    reviewed_at: String(formData.get("reviewed_at") ?? "") || null,
    status: "published",
    published_at: new Date().toISOString(),
  }, { onConflict: "slug" });
  await writeAuditLog({ actorUserId: session.userId, action: "cms.save", entityType: "cms_page" });
  refresh();
}

export async function saveSeoPage(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  await session.supabase.from("seo_landing_pages").upsert({
    slug: String(formData.get("slug") ?? ""),
    title: String(formData.get("title") ?? ""),
    body: String(formData.get("body") ?? ""),
    status: "published",
    published_at: new Date().toISOString(),
    filters: { index: String(formData.get("index") ?? "index") } as Json,
  }, { onConflict: "slug" });
  await writeAuditLog({ actorUserId: session.userId, action: "seo.save", entityType: "seo_landing_page" });
  refresh();
}

export async function saveAdCampaign(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  await session.supabase.from("ad_campaigns").insert({
    name: String(formData.get("name") ?? "Banner"),
    status: "active",
    starts_at: String(formData.get("starts_at") ?? "") || null,
    ends_at: String(formData.get("ends_at") ?? "") || null,
    targeting_params: {
      width: 1614,
      height: 480,
      format: String(formData.get("format") ?? "banner"),
      dsa_article_26: String(formData.get("targeting") ?? ""),
    },
  });
  await writeAuditLog({ actorUserId: session.userId, action: "ads.create", entityType: "ad_campaign" });
  refresh();
}

export async function saveRedirect(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  await session.supabase.from("redirects").insert({
    from_path: String(formData.get("from_path") ?? ""),
    to_path: String(formData.get("to_path") ?? ""),
    status_code: Number(formData.get("status_code") ?? 301),
    is_active: true,
  });
  await writeAuditLog({ actorUserId: session.userId, action: "redirect.create", entityType: "redirect" });
  refresh();
}

export async function toggleFeatureFlag(formData: FormData) {
  const session = await requireAdminSession(["super_admin"]);
  const key = String(formData.get("key") ?? "");
  const enabled = String(formData.get("enabled") ?? "") === "true";
  await session.supabase.from("feature_flags").update({ enabled }).eq("key", key);
  await writeAuditLog({ actorUserId: session.userId, action: "flag.toggle", entityType: "feature_flag", payload: { key, enabled } });
  refresh();
}

export async function replayWebhook(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "finance"]);
  const eventId = String(formData.get("event_id") ?? "");
  const service = createServiceSupabaseClient();
  const { data: stored } = await session.supabase.from("stripe_webhook_events").select("event_id, processed_at, payload").eq("event_id", eventId).maybeSingle();
  if (service && stored && !stored.processed_at) {
    await processStripeEvent(service, stored.payload as unknown as Stripe.Event);
    await service.from("stripe_webhook_events").update({ processed_at: new Date().toISOString() }).eq("event_id", eventId);
  }
  await writeAuditLog({
    actorUserId: session.userId,
    action: "webhook.replay",
    entityType: "stripe_webhook_event",
    payload: { eventId, replayed: Boolean(stored && !stored.processed_at) },
  });
  refresh();
}

export async function creditInvoice(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "finance"]);
  const id = String(formData.get("id") ?? "");
  await session.supabase.from("invoices").update({ status: "credited" }).eq("id", id);
  await writeAuditLog({ actorUserId: session.userId, action: "invoice.credit", entityType: "invoice", entityId: id });
  refresh();
}

export async function syncTariffs() {
  const session = await requireAdminSession(["super_admin", "finance"]);
  const result = await syncTariffPlansWithStripe(session.supabase);
  await writeAuditLog({ actorUserId: session.userId, action: "tariff.sync", entityType: "tariff_plan", payload: result });
  refresh();
}

export async function saveUnitEconomics(formData: FormData) {
  const session = await requireAdminSession(["super_admin", "finance"]);
  const details = {
    vercel_eur: Number(formData.get("vercel") ?? 0),
    supabase_eur: Number(formData.get("supabase") ?? 0),
    r2_eur: Number(formData.get("r2") ?? 0),
  };
  await session.supabase.from("system_status").upsert({ component: "unit_economics", status: "ok", details, checked_at: new Date().toISOString() }, { onConflict: "component" });
  await writeAuditLog({ actorUserId: session.userId, action: "system.unit_economics", entityType: "system_status", payload: details });
  refresh();
}

export async function endImpersonation() {
  const session = await requireAdminSession(["super_admin", "support"]);
  const store = await cookies();
  const id = store.get("caravamo_impersonation")?.value;
  if (id) {
    await session.supabase.from("impersonation_sessions").update({ ended_at: new Date().toISOString() }).eq("id", id);
    store.delete("caravamo_impersonation");
  }
  await writeAuditLog({ actorUserId: session.userId, action: "impersonation.end", entityType: "impersonation_session", entityId: id ?? null });
  redirect("/admin/haendler");
}

export async function saveSystemStatus(formData: FormData) {
  const session = await requireAdminSession(["super_admin"]);
  const component = String(formData.get("component") ?? "");
  const status = String(formData.get("status") ?? "ok");
  await session.supabase.from("system_status").update({ status, checked_at: new Date().toISOString() }).eq("component", component);
  await writeAuditLog({ actorUserId: session.userId, action: "system.status", entityType: "system_status", payload: { component, status } });
  refresh();
}
