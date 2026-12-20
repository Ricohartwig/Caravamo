"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { verifyTurnstileToken } from "@/lib/turnstile";

const newsletterSchema = z.object({
  email: z.string().email("Bitte eine gültige E-Mail-Adresse angeben."),
  consent: z.literal("on", {
    error: "Bitte die Einwilligung zum Newsletter bestätigen.",
  }),
});

const reportSchema = z.object({
  reason: z.string().min(3, "Bitte einen Grund angeben."),
  details: z.string().min(10, "Bitte den Sachverhalt genauer beschreiben."),
  email: z.string().email("Bitte eine gültige E-Mail-Adresse angeben."),
  url: z.string().optional(),
  turnstileToken: z.string().optional(),
});

export type ActionState = {
  ok: boolean;
  message: string;
};

export async function subscribeNewsletter(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = newsletterSchema.safeParse({
    email: formData.get("email"),
    consent: formData.get("consent"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Ungültige Eingabe.",
    };
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Der Newsletter ist in dieser Umgebung noch nicht angebunden.",
    };
  }

  const token = randomUUID();
  const consentText =
    "Ich willige ein, den Caravamo-Newsletter zu erhalten. Die Einwilligung kann ich jederzeit widerrufen.";

  const { error } = await supabase.from("newsletter_subscriptions").upsert(
    {
      email: parsed.data.email.toLowerCase(),
      status: "pending",
      confirm_token: token,
      consent_text: consentText,
      consented_at: new Date().toISOString(),
    },
    { onConflict: "email" },
  );

  if (error) {
    return {
      ok: false,
      message: "Die Anmeldung konnte nicht gespeichert werden.",
    };
  }

  await supabase.from("consent_logs").insert({
    purpose: "newsletter",
    granted: true,
    source: "homepage_doi",
    email: parsed.data.email.toLowerCase(),
    payload: { double_opt_in: true, confirm_token: token },
  });

  revalidatePath("/");
  const mailConfigured = Boolean(process.env.RESEND_API_KEY);
  return {
    ok: true,
    message: mailConfigured
      ? "Bitte bestätige die Anmeldung über den Link in der E-Mail."
      : `Bitte bestätige die Anmeldung über den Double-Opt-In-Link: /newsletter/bestaetigen?token=${token}`,
  };
}

export async function submitDsaReport(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = reportSchema.safeParse({
    reason: formData.get("reason"),
    details: formData.get("details"),
    email: formData.get("email"),
    url: formData.get("url") || undefined,
    turnstileToken: formData.get("cf-turnstile-response") || undefined,
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Ungültige Eingabe.",
    };
  }

  const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken);
  if (!turnstile.ok) {
    return {
      ok: false,
      message: turnstile.message ?? "Sicherheitsprüfung fehlgeschlagen.",
    };
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Die Meldestelle ist in dieser Umgebung noch nicht angebunden.",
    };
  }

  const slug = parsed.data.url?.match(/\/fahrzeug\/([^/?#]+)/)?.[1];
  const vehicle = slug
    ? await supabase.from("vehicles").select("id, organization_id").eq("slug", slug).maybeSingle()
    : { data: null };

  const { error: reportError } = await supabase
    .from("moderation_reports")
    .insert({
      reason: parsed.data.reason,
      details: `${parsed.data.details}\nKontakt: ${parsed.data.email}${
        parsed.data.url ? `\nURL: ${parsed.data.url}` : ""
      }`,
      status: "open",
      vehicle_id: vehicle.data?.id ?? null,
      organization_id: vehicle.data?.organization_id ?? null,
    });

  const { error: ticketError } = await supabase.from("dsa_tickets").insert({
    article: "16",
    status: "open",
    vehicle_id: vehicle.data?.id ?? null,
    organization_id: vehicle.data?.organization_id ?? null,
    payload: {
      email: parsed.data.email,
      reason: parsed.data.reason,
      details: parsed.data.details,
      url: parsed.data.url ?? null,
      turnstile_skipped: turnstile.skipped,
    },
  });

  if (reportError || ticketError) {
    return {
      ok: false,
      message: "Die Meldung konnte nicht gespeichert werden.",
    };
  }

  return {
    ok: true,
    message: "Danke. Die Meldung ist eingegangen und wird geprüft.",
  };
}
