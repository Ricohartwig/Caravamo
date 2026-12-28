"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormResult } from "@/actions/contact";
import { getPlan, isPlan, isPurchase, PRIVATE_IMAGES, PURCHASES } from "@/config/plans";
import { getAccount, hasActivePlan } from "@/lib/data/account";
import { validateDraft, type Draft, type DraftErrors } from "@/lib/draft";
import { isDemo, MEDIA_URL, SITE_URL } from "@/lib/env";
import { findPostalCode } from "@/lib/geo";
import { revalidateMarket } from "@/lib/revalidate";
import { deleteObjects, deleteVideo } from "@/lib/storage";
import { ensureCustomer, priceId, stripe, stripeReady } from "@/lib/stripe";
import { adminClient, getUser } from "@/lib/supabase/server";
import { COUNTRIES, keysOf } from "@/lib/vehicle";

type Result = { ok: true; message?: string; id?: string } | { ok: false; message: string; errors?: DraftErrors };
const DEMO: Result = { ok: false, message: "Im Demo-Modus wird nichts gespeichert." };
const LOGIN: Result = { ok: false, message: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an." };

const PROBLEMS: Record<string, string> = {
  incomplete: "Es fehlen noch Pflichtangaben.", image_required: "Lade mindestens ein Bild hoch.", unknown_postal_code: "Diese Postleitzahl kennen wir nicht. Prüf bitte PLZ und Land.",
  imprint_required: "Ergänze zuerst Anschrift, Telefon und Impressum in deinem Händlerprofil.", subscription_required: "Dafür brauchst du ein Händler-Paket oder ein Einzelinserat.",
  quota_reached: "Dein Paket ist voll. Pausiere ein Fahrzeug oder wechsle in ein größeres Paket.", payment_required: "Das Inserat ist noch nicht bezahlt oder abgelaufen.",
  blocked: "Dieses Inserat ist gesperrt. Bitte schreib uns, wenn du das für einen Irrtum hältst.",
  not_found: "Dieses Inserat gibt es nicht mehr.", not_active: "Dieses Inserat ist gerade nicht online.",
};
const explain = (message: string) => PROBLEMS[Object.keys(PROBLEMS).find((k) => message.includes(k)) ?? ""] ?? "Das hat nicht geklappt. Bitte versuch es noch einmal.";
const isId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

function refresh(slug?: string | null) {
  revalidateMarket(slug);
  revalidatePath("/konto", "layout");
}

export async function saveListing(id: string | null, draft: Draft): Promise<Result> {
  if (isDemo) return DEMO;
  const { data, errors } = validateDraft(draft);
  if (!data) return { ok: false, message: "Bitte prüf die markierten Felder.", errors };
  const { supabase, user } = await getUser();
  if (!user) return LOGIN;
  const account = await getAccount();
  const geo = data.postalCode ? findPostalCode(data.country, data.postalCode) : null;
  if (data.postalCode && !geo) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: { postalCode: `Diese PLZ gibt es in ${COUNTRIES[data.country]} nicht.` } };
  const row = {
    category: data.category, condition: data.condition, make: data.make, model: data.model, base_vehicle: data.baseVehicle, first_registration: data.firstRegistration, mileage_km: data.mileageKm,
    power_kw: data.powerKw, gearbox: data.gearbox, fuel: data.fuel, emission_class: data.emissionClass, previous_owners: data.previousOwners, gvw_kg: data.gvwKg, mass_kg: data.massKg,
    sleeps: data.sleeps, seats: data.seats, length_cm: data.lengthCm, width_cm: data.widthCm, height_cm: data.heightCm, beds: data.beds, features: data.features, hu_until: data.huUntil, gas_until: data.gasUntil,
    title: data.title, description: data.description, price: data.price, currency: data.currency, negotiable: data.negotiable, vat_deductible: account?.role === "dealer" && data.vatDeductible,
    postal_code: data.postalCode, city: data.city || geo?.place || "", country: data.country, lat: geo?.lat ?? null, lng: geo?.lng ?? null,
  };
  const query = id && isId(id) ? supabase.from("listings").update(row).eq("id", id).eq("owner_id", user.id) : supabase.from("listings").insert({ ...row, owner_id: user.id });
  const { data: saved, error } = await query.select("id, slug").maybeSingle();
  if (error) {
    console.error("Inserat nicht gespeichert", error.message);
    return { ok: false, message: error.message.includes("active_is_complete") ? "Dieses Inserat ist online. Pflichtangaben dürfen deshalb nicht leer sein." : "Speichern hat nicht geklappt. Bitte versuch es noch einmal." };
  }
  if (!saved) return { ok: false, message: PROBLEMS.not_found };
  refresh(saved.slug);
  return { ok: true, id: saved.id };
}

export async function setListingStatus(id: string, status: "active" | "paused" | "sold"): Promise<Result> {
  if (isDemo) return DEMO;
  const { user } = await getUser();
  if (!user) return LOGIN;
  if (!isId(id) || !["active", "paused", "sold"].includes(status)) return { ok: false, message: PROBLEMS.not_found };
  const db = adminClient();
  const { error } = await db.rpc("set_listing_status", { p_listing: id, p_user: user.id, p_status: status });
  if (error) return { ok: false, message: explain(error.message) };
  const { data } = await db.from("listings").select("slug").eq("id", id).single();
  refresh(data?.slug);
  return { ok: true, message: { active: "Das Inserat ist online.", paused: "Das Inserat ist pausiert.", sold: "Als verkauft markiert. Glückwunsch!" }[status] };
}

export async function deleteListing(id: string): Promise<Result> {
  if (isDemo) return DEMO;
  const { supabase, user } = await getUser();
  if (!user) return LOGIN;
  const { data } = await supabase.from("listings").select("slug, media:listing_media(object_key, thumb_key, video_id)").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!data) return { ok: false, message: PROBLEMS.not_found };
  const { error } = await supabase.from("listings").delete().eq("id", id).eq("owner_id", user.id);
  if (error) return { ok: false, message: "Löschen hat nicht geklappt. Bitte versuch es noch einmal." };
  await deleteObjects(data.media.flatMap((m) => [m.object_key, m.thumb_key]));
  await Promise.all(data.media.filter((m) => m.video_id).map((m) => deleteVideo(m.video_id)));
  refresh(data.slug);
  return { ok: true, message: "Inserat gelöscht." };
}

async function ownMedia(listingId: string) {
  const { supabase, user } = await getUser();
  if (!user || !isId(listingId)) return null;
  const { data } = await supabase.from("listings").select("slug, status, media:listing_media(id, kind, object_key, thumb_key, video_id)").eq("id", listingId).eq("owner_id", user.id).maybeSingle();
  return data;
}

export async function reorderMedia(listingId: string, ids: string[]): Promise<Result> {
  if (isDemo) return { ok: true };
  const own = await ownMedia(listingId);
  if (!own) return LOGIN;
  const valid = new Set(own.media.map((m) => m.id));
  const db = adminClient();
  const results = await Promise.all(ids.filter((id) => valid.has(id)).map((id, position) => db.from("listing_media").update({ position }).eq("id", id)));
  if (results.some((r) => r.error)) return { ok: false, message: "Die Reihenfolge konnte nicht gespeichert werden." };
  refresh(own.slug);
  return { ok: true };
}

export async function deleteMedia(listingId: string, mediaId: string): Promise<Result> {
  if (isDemo) return { ok: true };
  const own = await ownMedia(listingId);
  const item = own?.media.find((m) => m.id === mediaId);
  if (!own || !item) return { ok: false, message: "Die Datei wurde nicht gefunden." };
  if (own.status === "active" && item.kind === "image" && own.media.filter((m) => m.kind === "image").length === 1) return { ok: false, message: "Ein Inserat braucht mindestens ein Bild. Lade zuerst ein neues hoch." };
  const { error } = await adminClient().from("listing_media").delete().eq("id", mediaId);
  if (error) return { ok: false, message: "Löschen hat nicht geklappt." };
  await deleteObjects([item.object_key, item.thumb_key]);
  if (item.video_id) await deleteVideo(item.video_id);
  refresh(own.slug);
  return { ok: true };
}

// ------------------------------------------------------------------ Händlerprofil, Konto, Anfragen

const short = (max: number) => z.string().trim().max(max, `Höchstens ${max} Zeichen.`);
const DealerForm = z.object({
  name: z.string().trim().min(2, "Bitte gib den Namen deines Betriebs an.").max(100), description: short(4000), street: z.string().trim().min(3, "Bitte gib Straße und Hausnummer an.").max(120),
  postalCode: z.string().trim(), city: z.string().trim().min(2, "Bitte gib den Ort an.").max(80), country: z.enum(keysOf(COUNTRIES)),
  phone: z.string().trim().min(5, "Bitte gib eine Telefonnummer an.").max(40), whatsapp: short(40), email: z.email("Diese E-Mail-Adresse ist nicht vollständig."),
  website: z.string().trim().max(200).transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v)).refine((v) => !v || z.url({ protocol: /^https?$/ }).safeParse(v).success, "Diese Webadresse ist nicht vollständig."),
  legalName: z.string().trim().min(2, "Bitte gib den vollständigen Firmennamen mit Rechtsform an.").max(150), legalRepresentative: short(150), registerEntry: short(150), vatId: short(40), supervisoryAuthority: short(200), hours: short(1500),
});

export async function saveDealer(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return { ok: false, message: "Im Demo-Modus wird nichts gespeichert." };
  const p = DealerForm.safeParse(Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)])));
  if (!p.success) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message]).reverse()) };
  const d = p.data;
  const geo = findPostalCode(d.country, d.postalCode);
  if (!geo) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: { postalCode: `Diese PLZ gibt es in ${COUNTRIES[d.country]} nicht.` } };
  const { supabase, user } = await getUser();
  if (!user) return { ok: false, message: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an." };
  const openingHours = d.hours.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 14).map((l) => { const i = l.indexOf(":"); return i > 0 ? { day: l.slice(0, i).trim(), hours: l.slice(i + 1).trim() } : { day: l, hours: "" }; });
  const { data, error } = await supabase.from("dealers").update({
    name: d.name, description: d.description, street: d.street, postal_code: geo.postalCode, city: d.city, country: d.country, lat: geo.lat, lng: geo.lng, phone: d.phone, whatsapp: d.whatsapp, email: d.email, website: d.website,
    opening_hours: openingHours, legal_name: d.legalName, legal_representative: d.legalRepresentative, register_entry: d.registerEntry, vat_id: d.vatId, supervisory_authority: d.supervisoryAuthority,
  }).eq("owner_id", user.id).select("slug").maybeSingle();
  if (error || !data) return { ok: false, message: "Speichern hat nicht geklappt. Bitte versuch es noch einmal." };
  revalidatePath(`/haendler/${data.slug}`);
  revalidatePath("/haendler");
  revalidatePath("/konto", "layout");
  return { ok: true, message: "Händlerprofil gespeichert." };
}

export async function saveProfile(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return { ok: false, message: "Im Demo-Modus wird nichts gespeichert." };
  const name = String(form.get("name") ?? "").trim(), phone = String(form.get("phone") ?? "").trim();
  if (name.length < 2 || name.length > 80) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: { name: "Bitte gib deinen Namen an." } };
  if (phone.length > 40) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: { phone: "Die Telefonnummer ist zu lang." } };
  const { supabase, user } = await getUser();
  if (!user) return { ok: false, message: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an." };
  const { error } = await supabase.from("profiles").update({ display_name: name, phone }).eq("id", user.id);
  if (error) return { ok: false, message: "Speichern hat nicht geklappt." };
  revalidatePath("/konto", "layout");
  return { ok: true, message: "Gespeichert." };
}

export async function setInquiryStatus(id: string, status: "read" | "answered" | "archived"): Promise<Result> {
  if (isDemo) return DEMO;
  const { supabase, user } = await getUser();
  if (!user) return LOGIN;
  const { error } = await supabase.from("inquiries").update({ status }).eq("id", id).eq("recipient_id", user.id);
  if (error) return { ok: false, message: "Das hat nicht geklappt." };
  revalidatePath("/konto", "layout");
  return { ok: true };
}

export async function deleteAccount(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return { ok: false, message: "Im Demo-Modus gibt es kein Konto zum Löschen." };
  if (String(form.get("confirm") ?? "").trim().toLowerCase() !== "löschen") return { ok: false, message: "Tippe zur Bestätigung das Wort löschen ein." };
  const account = await getAccount();
  if (!account) return { ok: false, message: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an." };
  if (hasActivePlan(account)) return { ok: false, message: "Kündige zuerst dein Händler-Paket. Danach kannst du das Konto löschen." };
  const db = adminClient();
  const { data: media } = await db.from("listing_media").select("object_key, thumb_key, video_id, listings!inner(owner_id)").eq("listings.owner_id", account.id);
  const { error } = await db.auth.admin.deleteUser(account.id);
  if (error) return { ok: false, message: "Löschen hat nicht geklappt. Bitte schreib uns kurz." };
  const own = (u: string | null | undefined) => (u && MEDIA_URL && u.startsWith(`${MEDIA_URL}/`) ? u.slice(MEDIA_URL.length + 1) : null);
  await deleteObjects([...(media ?? []).flatMap((m) => [m.object_key, m.thumb_key]), own(account.dealer?.logoUrl), own(account.dealer?.coverUrl)]);
  await Promise.all((media ?? []).filter((m) => m.video_id).map((m) => deleteVideo(m.video_id)));
  revalidateMarket();
  await (await getUser()).supabase.auth.signOut();
  redirect("/?konto=geloescht");
}

// ------------------------------------------------------------------ Bezahlen (Stripe Checkout und Kundenportal)

const NO_STRIPE: Result = { ok: false, message: "Die Bezahlung ist noch nicht freigeschaltet." };
const taxes = process.env.STRIPE_AUTOMATIC_TAX === "1";

export async function startPurchase(listingId: string, purchase: string, consent: boolean): Promise<Result> {
  if (isDemo) return { ok: false, message: "Im Demo-Modus ist keine Zahlung möglich." };
  if (!stripeReady) return NO_STRIPE;
  if (!isPurchase(purchase) || !isId(listingId)) return { ok: false, message: PROBLEMS.not_found };
  const account = await getAccount();
  if (!account) return LOGIN;
  const kind = account.role === "dealer" ? "dealer" : "private";
  if (kind === "private" && !consent) return { ok: false, message: "Bitte bestätige zuerst den Hinweis zum Widerrufsrecht." };
  const db = adminClient();
  const { data: l } = await db.from("listings").select("id, status, max_images").eq("id", listingId).eq("owner_id", account.id).maybeSingle();
  if (!l) return { ok: false, message: PROBLEMS.not_found };
  if (purchase === "medien" && l.max_images > PRIVATE_IMAGES) return { ok: false, message: "Dieses Extra ist für das Inserat schon aktiv." };
  if (purchase === "top" && l.status !== "active") return { ok: false, message: "Eine Top-Platzierung lohnt sich erst, wenn das Inserat online ist." };
  if (purchase === "inserat") {
    const { data: problem, error } = await db.rpc("listing_problem", { p_listing: listingId, p_user: account.id });
    if (error || problem) return { ok: false, message: explain(problem ?? "") };
  }
  let url: string | null = null;
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment", locale: "de", customer: await ensureCustomer(account.id, account.email, account.dealer?.legalName || account.name), customer_update: { address: "auto", name: "auto" },
      line_items: [{ price: await priceId(PURCHASES[purchase].lookupKey[kind]), quantity: 1 }], billing_address_collection: "required",
      invoice_creation: { enabled: true }, tax_id_collection: { enabled: kind === "dealer" }, automatic_tax: { enabled: taxes },
      metadata: { listing_id: listingId, user_id: account.id, purchase, ...(kind === "private" ? { widerruf_zustimmung: new Date().toISOString() } : {}) },
      success_url: `${SITE_URL}/konto?zahlung=ok`, cancel_url: purchase === "top" ? `${SITE_URL}/konto` : `${SITE_URL}/konto/inserate/${listingId}`,
    });
    url = session.url;
  } catch (e) { console.error("Checkout", e); }
  if (!url) return { ok: false, message: "Die Bezahlseite lässt sich gerade nicht öffnen. Bitte versuch es gleich noch einmal." };
  redirect(url);
}

export async function startSubscription(planId: string): Promise<Result> {
  if (isDemo) return { ok: false, message: "Im Demo-Modus ist keine Zahlung möglich." };
  if (!stripeReady) return NO_STRIPE;
  const account = await getAccount();
  if (!account) redirect("/registrieren?typ=haendler");
  if (!account.dealer || !isPlan(planId)) return { ok: false, message: "Pakete gibt es nur für Händlerkonten." };
  if (hasActivePlan(account)) return openPortal(); // Wechsel läuft über das Portal, sonst entstünden zwei Abos
  let url: string | null = null;
  try {
    const customer = await ensureCustomer(account.id, account.email, account.dealer.legalName || account.dealer.name);
    const running = await stripe().subscriptions.list({ customer, status: "active", limit: 1 });
    if (running.data.length) return openPortal();
    const session = await stripe().checkout.sessions.create({
      mode: "subscription", locale: "de", customer, customer_update: { address: "auto", name: "auto" }, line_items: [{ price: await priceId(getPlan(planId)!.id), quantity: 1 }],
      billing_address_collection: "required", tax_id_collection: { enabled: true }, automatic_tax: { enabled: taxes }, subscription_data: { metadata: { dealer_id: account.dealer.id } },
      success_url: `${SITE_URL}/konto/abo?zahlung=ok`, cancel_url: `${SITE_URL}/konto/abo`,
    });
    url = session.url;
  } catch (e) { console.error("Abo-Checkout", e); }
  if (!url) return { ok: false, message: "Die Bezahlseite lässt sich gerade nicht öffnen. Bitte versuch es gleich noch einmal." };
  redirect(url);
}

export async function openPortal(): Promise<Result> {
  if (isDemo) return { ok: false, message: "Im Demo-Modus gibt es kein Kundenportal." };
  if (!stripeReady) return NO_STRIPE;
  const account = await getAccount();
  if (!account) return LOGIN;
  let url: string | null = null;
  try {
    const customer = await ensureCustomer(account.id, account.email, account.dealer?.legalName || account.name);
    url = (await stripe().billingPortal.sessions.create({ customer, locale: "de", return_url: `${SITE_URL}/konto/abo` })).url;
  } catch (e) { console.error("Kundenportal", e); }
  if (!url) return { ok: false, message: "Das Kundenportal lässt sich gerade nicht öffnen." };
  redirect(url);
}
