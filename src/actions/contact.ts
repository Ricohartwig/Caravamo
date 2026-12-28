"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { site } from "@/config/site";
import { isDemo } from "@/lib/env";
import { sendMail } from "@/lib/email";
import { adminClient } from "@/lib/supabase/server";

export type FormResult = { ok: true; message: string } | { ok: false; message: string; errors?: Record<string, string> };

const firstErrors = (e: z.ZodError) => Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]).reverse());

/** Täglich wechselnder, gesalzener Hash: reicht gegen Massenversand, ohne IP-Adressen zu speichern. */
async function senderHash() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unbekannt";
  const salt = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createHash("sha256").update(`${new Date().toISOString().slice(0, 10)}|${ip}|${salt}`).digest("hex");
}

const Inquiry = z.object({
  listingId: z.uuid().optional(),
  dealerId: z.uuid().optional(),
  name: z.string().trim().min(2, "Bitte gib deinen Namen an.").max(80, "Der Name ist zu lang."),
  email: z.email("Diese E-Mail-Adresse ist nicht vollständig.").max(200),
  phone: z.string().trim().max(40, "Die Telefonnummer ist zu lang."),
  message: z.string().trim().min(10, "Schreib bitte mindestens einen kurzen Satz.").max(3000, "Die Nachricht ist zu lang (höchstens 3.000 Zeichen)."),
});

export async function sendInquiry(_: FormResult | null, form: FormData): Promise<FormResult> {
  const get = (k: string) => String(form.get(k) ?? "");
  const parsed = Inquiry.safeParse({
    listingId: isDemo ? undefined : get("listingId") || undefined, dealerId: isDemo ? undefined : get("dealerId") || undefined,
    name: get("name"), email: get("email").trim(), phone: get("phone"), message: get("message"),
  });
  if (!parsed.success) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: firstErrors(parsed.error) };
  const d = parsed.data;
  if (get("website")) return { ok: true, message: "Deine Anfrage ist unterwegs." }; // Falle für Bots
  if (isDemo) return { ok: true, message: "Im Demo-Modus wird nichts versendet. Später landet deine Nachricht direkt beim Anbieter." };

  const db = adminClient();
  const hash = await senderHash();
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count } = await db.from("inquiries").select("id", { count: "exact", head: true }).eq("sender_hash", hash).gte("created_at", since);
  if ((count ?? 0) >= 10) return { ok: false, message: "Du hast gerade viele Anfragen verschickt. Bitte versuch es in einer Stunde noch einmal." };

  let recipient: string | undefined, dealerId: string | null = null, dealerEmail = "", subject = "Neue Anfrage";
  if (d.listingId) {
    const { data } = await db.from("listings").select("owner_id, dealer_id, make, model, slug, dealer:dealers(email)").eq("id", d.listingId).eq("status", "active").maybeSingle();
    if (!data) return { ok: false, message: "Dieses Fahrzeug ist nicht mehr online." };
    recipient = data.owner_id; dealerId = data.dealer_id;
    dealerEmail = (data.dealer as unknown as { email: string } | null)?.email ?? "";
    subject = `Anfrage zu ${data.make} ${data.model}`;
  } else if (d.dealerId) {
    const { data } = await db.from("dealers").select("id, owner_id, email").eq("id", d.dealerId).maybeSingle();
    recipient = data?.owner_id; dealerId = data?.id ?? null; dealerEmail = data?.email ?? "";
  }
  if (!recipient) return { ok: false, message: "Der Anbieter wurde nicht gefunden." };

  const { data: saved, error } = await db.from("inquiries").insert({
    recipient_id: recipient, listing_id: d.listingId ?? null, dealer_id: dealerId, sender_name: d.name, sender_email: d.email, sender_phone: d.phone, message: d.message, sender_hash: hash,
  }).select("id").single();
  if (error) { console.error("Anfrage nicht gespeichert", error.message); return { ok: false, message: "Die Anfrage konnte nicht gesendet werden. Bitte versuch es gleich noch einmal." }; }

  const to = dealerEmail || (await db.auth.admin.getUserById(recipient)).data.user?.email;
  if (to) await sendMail({
    to, subject, heading: subject, key: `anfrage/${saved.id}`, replyTo: d.email,
    paragraphs: [`${d.name} hat dir über ${site.name} geschrieben. Antworte einfach auf diese E-Mail.`], quote: d.message,
    facts: [["Name", d.name], ["E-Mail", d.email], ["Telefon", d.phone]], button: { label: "Anfrage im Konto öffnen", path: "/konto/anfragen" },
  });
  return { ok: true, message: "Deine Anfrage ist beim Anbieter. Die Antwort kommt direkt an deine E-Mail-Adresse." };
}

const Report = z.object({
  listingId: z.uuid(), reason: z.enum(["betrug", "falsch", "rechte", "gewerblich", "sonstiges"]),
  message: z.string().trim().min(10, "Beschreib bitte kurz, was nicht stimmt.").max(3000), email: z.union([z.literal(""), z.email("Diese E-Mail-Adresse ist nicht vollständig.")]),
});

export async function reportListing(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return { ok: true, message: "Im Demo-Modus wird nichts gespeichert." };
  const parsed = Report.safeParse({ listingId: form.get("listingId"), reason: form.get("reason"), message: form.get("message"), email: String(form.get("email") ?? "").trim() });
  if (!parsed.success) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: firstErrors(parsed.error) };
  const db = adminClient();
  const hash = await senderHash();
  const { count } = await db.from("reports").select("id", { count: "exact", head: true }).eq("sender_hash", hash);
  if ((count ?? 0) >= 10) return { ok: false, message: "Du hast heute schon viele Meldungen geschickt. Bitte schreib uns direkt per E-Mail." };
  const { data, error } = await db.from("reports").insert({ listing_id: parsed.data.listingId, reason: parsed.data.reason, message: parsed.data.message, reporter_email: parsed.data.email || null, sender_hash: hash }).select("id").single();
  if (error) return { ok: false, message: "Die Meldung konnte nicht gespeichert werden. Bitte versuch es noch einmal." };
  if (site.operator.email) await sendMail({ to: site.operator.email, subject: "Inserat gemeldet", heading: "Ein Inserat wurde gemeldet", key: `meldung/${data.id}`, paragraphs: [`Grund: ${parsed.data.reason}`], quote: parsed.data.message, facts: [["Inserat-ID", parsed.data.listingId], ["Kontakt", parsed.data.email]] });
  return { ok: true, message: "Danke für den Hinweis. Wir prüfen das Inserat." };
}
