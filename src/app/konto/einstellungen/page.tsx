export const instant = false;

import Link from "next/link";
import { requestAccountDeletion, saveAccountSettings, startNewsletterDoi } from "@/app/actions/konto";
import { CookieSettingsButton } from "@/components/konto/cookie-settings-button";
import { GdprExportButton } from "@/components/konto/gdpr-export-button";
import { MfaSetup } from "@/components/konto/mfa-setup";
import { Button } from "@/components/ui/button";
import { requireKontoSession } from "@/lib/konto/session";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export default async function KontoSettingsPage() {
  const { supabase, userId, email } = await requireKontoSession();
  const [{ data: profile }, { data: reports }, { data: tickets }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("moderation_reports").select("id, reason, status, created_at").eq("reporter_user_id", userId),
    supabase.from("dsa_tickets").select("id, article, status, created_at").eq("reporter_user_id", userId),
  ]);
  const service = createServiceSupabaseClient();
  const newsletter = service && email
    ? (await service.from("newsletter_subscriptions").select("status, confirmed_at").eq("email", email.toLowerCase()).maybeSingle()).data
    : null;
  const prefs = (profile?.notification_prefs ?? {}) as Record<string, boolean>;

  async function newsletterAction() {
    "use server";
    await startNewsletterDoi();
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Konto, Datenschutz und DSA</h1>
      <form action={saveAccountSettings} className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Anzeigename<input name="display_name" defaultValue={profile?.display_name ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Telefon<input name="phone" defaultValue={profile?.phone ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Straße<input name="street" defaultValue={profile?.street ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">PLZ<input name="postal_code" defaultValue={profile?.postal_code ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Ort<input name="city" defaultValue={profile?.city ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="search_email" defaultChecked={prefs.search_email !== false} /> Suchalerts per E-Mail</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="search_push" defaultChecked={Boolean(prefs.search_push)} /> Suchalerts per Web-Push</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="chat_email" defaultChecked={prefs.chat_email !== false} /> Chat per E-Mail</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="appointment_email" defaultChecked={prefs.appointment_email !== false} /> Termine per E-Mail</label>
        <Button type="submit" variant="cta" className="h-11">Einstellungen speichern</Button>
      </form>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Passwort und MFA</h2>
        <p className="text-sm"><Link className="underline" href="/passwort-vergessen">Passwort zurücksetzen</Link></p>
        <MfaSetup />
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Newsletter</h2>
        <p className="text-sm">Status: {newsletter?.status ?? "nicht angemeldet"}{profile?.newsletter_doi_at ? ` · bestätigt am ${new Date(profile.newsletter_doi_at).toLocaleDateString("de-DE")}` : ""}</p>
        <form action={newsletterAction}>
          <Button type="submit" variant="outline" className="h-11">Newsletter mit Double-Opt-In anmelden</Button>
        </form>
      </section>
      <CookieSettingsButton />
      <GdprExportButton />
      <form action={requestAccountDeletion} className="space-y-2">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hard" /> Endgültig löschen statt vorerst sperren</label>
        <Button type="submit" variant="destructive" className="h-11">Konto löschen</Button>
      </form>
      <section>
        <h2 className="text-xl font-semibold">Eigene DSA-Meldungen</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {(reports ?? []).map((report) => <li key={report.id}>{report.reason} · {report.status}</li>)}
          {(tickets ?? []).map((ticket) => <li key={ticket.id}>Art. {ticket.article} · {ticket.status}</li>)}
        </ul>
      </section>
    </div>
  );
}
