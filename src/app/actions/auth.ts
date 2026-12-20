"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import { safeNextPath } from "@/lib/konto/labels";

export type AuthState = { ok: boolean; message: string };

const credentials = z.object({
  email: z.string().email("Bitte eine gültige E-Mail-Adresse angeben."),
  password: z.string().min(8, "Das Passwort braucht mindestens 8 Zeichen."),
});

function appUrl() {
  return publicEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export async function signInWithPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Ungültige Eingabe." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: "Anmeldung fehlgeschlagen. Bitte Daten prüfen." };
  redirect(safeNextPath(String(formData.get("next") ?? "/konto")));
}

export async function signUpWithPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Ungültige Eingabe." };
  }
  if (formData.get("consent") !== "on") {
    return { ok: false, message: "Bitte die Datenschutzhinweise bestätigen." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${appUrl()}/auth/callback?next=/konto` },
  });
  if (error) return { ok: false, message: "Registrierung fehlgeschlagen." };
  return {
    ok: true,
    message: "Bitte bestätige die Registrierung über den Link in der E-Mail.",
  };
}

export async function sendMagicLink(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = z.string().email().safeParse(formData.get("email"));
  if (!email.success) return { ok: false, message: "Bitte eine gültige E-Mail-Adresse angeben." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: { emailRedirectTo: `${appUrl()}/auth/callback?next=/konto` },
  });
  if (error) return { ok: false, message: "Der Magic Link konnte nicht gesendet werden." };
  return { ok: true, message: "Wenn das Konto existiert, liegt ein Anmeldelink im Postfach." };
}

export async function requestPasswordReset(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = z.string().email().safeParse(formData.get("email"));
  if (!email.success) return { ok: false, message: "Bitte eine gültige E-Mail-Adresse angeben." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${appUrl()}/auth/callback?next=/passwort-neu`,
  });
  if (error) return { ok: false, message: "Die Zurücksetzung konnte nicht gestartet werden." };
  return { ok: true, message: "Wenn ein Konto existiert, liegt ein Link zum Zurücksetzen im Postfach." };
}

export async function updatePassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const password = z.string().min(8).safeParse(formData.get("password"));
  if (!password.success) return { ok: false, message: "Das Passwort braucht mindestens 8 Zeichen." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) return { ok: false, message: "Das Passwort konnte nicht geändert werden." };
  redirect("/konto/einstellungen");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
