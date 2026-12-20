import { replyToReview, saveDealerProfile, saveLocation } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default async function DealerSettingsPage() {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const settings = (session.organization.crm_settings ?? {}) as { autoresponder?: string; snippets?: string; webhook_url?: string };
  const [{ data: locations }, { data: documents }, { data: reviews }] = await Promise.all([
    session.supabase.from("locations").select("id, name, store_code, city").eq("organization_id", session.organization.id),
    session.supabase.from("organization_documents").select("id, doc_type, label").eq("organization_id", session.organization.id),
    session.supabase.from("reviews").select("id, rating, comment, dealer_reply").eq("organization_id", session.organization.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Profil, Filialen und KYBC</h1>
      <form action={saveDealerProfile} className="grid gap-3">
        <label className="text-sm">Impressum<textarea name="imprint_text" defaultValue={session.organization.imprint_text ?? ""} className="border-input mt-1 min-h-20 w-full rounded-lg border px-3 py-2" /></label>
        <label className="text-sm">AGB-URL<input name="terms_url" defaultValue={session.organization.terms_url ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Datenschutz-URL<input name="privacy_url" defaultValue={session.organization.privacy_url ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Widerruf-URL<input name="withdrawal_url" defaultValue={session.organization.withdrawal_url ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">USt-IdNr.<input name="vat_id" defaultValue={session.organization.vat_id ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Handelsregister<input name="trade_register" defaultValue={session.organization.trade_register ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Autoresponder<textarea name="autoresponder" defaultValue={settings.autoresponder ?? ""} className="border-input mt-1 min-h-16 w-full rounded-lg border px-3 py-2" /></label>
        <label className="text-sm">Textbausteine<textarea name="snippets" defaultValue={settings.snippets ?? ""} className="border-input mt-1 min-h-16 w-full rounded-lg border px-3 py-2" /></label>
        <label className="text-sm">CRM-Webhook<input name="webhook_url" defaultValue={settings.webhook_url ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <Button type="submit" variant="cta" className="h-11">Profil speichern</Button>
      </form>
      <section>
        <h2 className="text-xl font-semibold">Filialen</h2>
        <ul className="text-sm">{(locations ?? []).map((location) => <li key={location.id}>{location.name} · {location.store_code} · {location.city}</li>)}</ul>
        <form action={saveLocation} className="mt-3 grid gap-2 sm:grid-cols-2">
          <input name="name" placeholder="Name" className="border-input h-11 rounded-lg border px-3" />
          <input name="store_code" placeholder="store_code" className="border-input h-11 rounded-lg border px-3" />
          <input name="street" placeholder="Straße" className="border-input h-11 rounded-lg border px-3" />
          <input name="postal_code" placeholder="PLZ" className="border-input h-11 rounded-lg border px-3" />
          <input name="city" placeholder="Ort" className="border-input h-11 rounded-lg border px-3" />
          <Button type="submit" variant="outline" className="h-11">Filiale anlegen</Button>
        </form>
      </section>
      <section>
        <h2 className="text-xl font-semibold">KYBC-Unterlagen</h2>
        <p className="text-sm">Handelsregister, Gewerbeanmeldung, USt-IdNr. und wirtschaftlich Berechtigte gemäß DSA Art. 30 liegen im privaten Bucket.</p>
        <ul className="text-sm">{(documents ?? []).map((doc) => <li key={doc.id}>{doc.doc_type}: {doc.label}</li>)}</ul>
        <form action="/api/documents/upload" method="post" encType="multipart/form-data" className="mt-2 space-y-2">
          <input type="hidden" name="scope" value="organization" />
          <input type="hidden" name="organizationId" value={session.organization.id} />
          <select name="docType" className="border-input h-11 rounded-lg border px-3">
            <option value="kybc_hr">Handelsregister</option>
            <option value="kybc_gewerbe">Gewerbeanmeldung</option>
            <option value="kybc_ust">USt-IdNr.</option>
            <option value="kybc_ubo">Wirtschaftlich Berechtigte</option>
          </select>
          <input type="file" name="file" accept="application/pdf" required />
          <Button type="submit" variant="outline" className="h-11">KYBC-Dokument hochladen</Button>
        </form>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Bewertungen</h2>
        {(reviews ?? []).map((review) => (
          <form key={review.id} action={replyToReview} className="mt-2 space-y-2">
            <input type="hidden" name="id" value={review.id} />
            <p className="text-sm">{review.rating} · {review.comment}</p>
            <input name="reply" defaultValue={review.dealer_reply ?? ""} className="border-input h-11 w-full rounded-lg border px-3" />
            <Button type="submit" variant="outline" className="h-11">Antwort speichern</Button>
          </form>
        ))}
      </section>
    </div>
  );
}
