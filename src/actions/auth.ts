"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormResult } from "@/actions/contact";
import { isDemo, SITE_URL } from "@/lib/env";
import { userClient } from "@/lib/supabase/server";

const demo: FormResult = { ok: false, message: "Im Demo-Modus gibt es keine Anmeldung. Über „Demo-Konto ansehen“ siehst du den Händlerbereich." };
const errorsOf = (e: z.ZodError) => Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]).reverse());
/** Nur Ziele auf dieser Website, sonst ließe sich der Login für Weiterleitungen missbrauchen. */
const safeNext = (v: FormDataEntryValue | null) => { const s = String(v ?? ""); return /^\/(?![/\\])/.test(s) ? s : "/konto"; };
const email = z.email("Diese E-Mail-Adresse ist nicht vollständig.");
const password = z.string().min(10, "Das Passwort braucht mindestens 10 Zeichen.").max(72, "Das Passwort darf höchstens 72 Zeichen haben.");

export async function signIn(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return demo;
  const supabase = await userClient();
  const { error } = await supabase.auth.signInWithPassword({ email: String(form.get("email") ?? "").trim(), password: String(form.get("password") ?? "") });
  if (error) return { ok: false, message: error.code === "email_not_confirmed" ? "Bitte bestätige zuerst deine E-Mail-Adresse. Den Link findest du in deinem Postfach." : error.status === 429 ? "Zu viele Versuche. Bitte warte ein paar Minuten." : "E-Mail-Adresse oder Passwort stimmt nicht." };
  redirect(safeNext(form.get("weiter")));
}

const SignUp = z.object({
  role: z.enum(["private", "dealer"]), name: z.string().trim().min(2, "Bitte gib deinen Namen an.").max(80), company: z.string().trim().max(100), email, password,
  terms: z.literal("on", "Bitte stimme den AGB zu."),
}).refine((d) => d.role === "private" || d.company.length >= 2, { path: ["company"], message: "Bitte gib den Namen deines Betriebs an." });

export async function signUp(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return demo;
  const p = SignUp.safeParse({ role: form.get("role"), name: form.get("name") ?? "", company: form.get("company") ?? "", email: String(form.get("email") ?? "").trim(), password: form.get("password") ?? "", terms: form.get("terms") });
  if (!p.success) return { ok: false, message: "Bitte prüf die markierten Felder.", errors: errorsOf(p.error) };
  const supabase = await userClient();
  const { data, error } = await supabase.auth.signUp({
    email: p.data.email, password: p.data.password,
    options: { data: { role: p.data.role, name: p.data.name, company: p.data.company }, emailRedirectTo: `${SITE_URL}/auth/callback?weiter=${p.data.role === "dealer" ? "/konto/haendlerprofil" : "/konto"}` },
  });
  if (error) return { ok: false, message: error.code === "weak_password" ? "Dieses Passwort ist zu leicht zu erraten. Bitte wähl ein anderes." : error.status === 429 ? "Zu viele Registrierungen in kurzer Zeit. Bitte versuch es später noch einmal." : "Die Registrierung hat nicht geklappt. Bitte versuch es noch einmal." };
  if (data.session) redirect(p.data.role === "dealer" ? "/konto/haendlerprofil" : "/konto");
  return { ok: true, message: `Fast fertig: Wir haben dir eine E-Mail an ${p.data.email} geschickt. Öffne den Link darin, um dein Konto zu aktivieren.` };
}

export async function requestReset(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return demo;
  const p = email.safeParse(String(form.get("email") ?? "").trim());
  if (!p.success) return { ok: false, message: "Diese E-Mail-Adresse ist nicht vollständig." };
  const supabase = await userClient();
  await supabase.auth.resetPasswordForEmail(p.data, { redirectTo: `${SITE_URL}/auth/callback?weiter=/passwort-neu` });
  return { ok: true, message: "Wenn es zu dieser Adresse ein Konto gibt, ist jetzt eine E-Mail mit einem Link unterwegs." };
}

export async function updatePassword(_: FormResult | null, form: FormData): Promise<FormResult> {
  if (isDemo) return demo;
  const p = password.safeParse(form.get("password") ?? "");
  if (!p.success) return { ok: false, message: p.error.issues[0].message };
  const supabase = await userClient();
  const { error } = await supabase.auth.updateUser({ password: p.data });
  if (error) return { ok: false, message: error.code === "same_password" ? "Das ist dein bisheriges Passwort. Bitte wähl ein neues." : "Das Passwort konnte nicht geändert werden. Fordere bitte einen neuen Link an." };
  return { ok: true, message: "Dein neues Passwort ist gespeichert." };
}

export async function signOut() {
  if (!isDemo) await (await userClient()).auth.signOut();
  redirect("/");
}
