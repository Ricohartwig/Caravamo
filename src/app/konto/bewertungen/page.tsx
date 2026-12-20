export const instant = false;

import Link from "next/link";
import { submitReview } from "@/app/actions/konto";
import { Button } from "@/components/ui/button";
import { leadStageLabel } from "@/lib/konto/labels";
import { requireKontoSession } from "@/lib/konto/session";

export default async function KontoReviewsPage() {
  const { supabase, userId } = await requireKontoSession();
  const [{ data: leads }, { data: reviews }] = await Promise.all([
    supabase.from("leads").select("id, organization_id, stage, vehicle_id").eq("user_id", userId),
    supabase.from("reviews").select("id, lead_id, rating, status, comment").eq("user_id", userId),
  ]);
  const reviewed = new Set((reviews ?? []).map((review) => review.lead_id));
  const openLeads = (leads ?? []).filter((lead) => !reviewed.has(lead.id));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Bewertungen</h1>
      <p className="text-sm">
        Eine Händlerbewertung ist nur nach einem eigenen Kontakt möglich.{" "}
        <Link className="underline" href="/bewertungsechtheit">So prüfen wir Bewertungsechtheit</Link>
      </p>
      {openLeads.length === 0 ? <p>Kein verifizierter Kontakt ohne Bewertung.</p> : null}
      {openLeads.map((lead) => (
        <form key={lead.id} action={submitReview} className="border-border space-y-2 rounded-xl border p-4">
          <input type="hidden" name="lead_id" value={lead.id} />
          <p className="text-sm">Verifizierter Kontakt · {leadStageLabel(lead.stage)}</p>
          <label className="block text-sm">Sterne
            <input name="rating" type="number" min={1} max={5} defaultValue={5} className="border-input mt-1 h-11 w-full rounded-lg border px-3" />
          </label>
          <label className="block text-sm">Kommentar
            <textarea name="comment" className="border-input mt-1 min-h-20 w-full rounded-lg border px-3 py-2" />
          </label>
          <Button type="submit" variant="cta" className="h-11">Bewertung abgeben</Button>
        </form>
      ))}
      <ul className="space-y-2">
        {(reviews ?? []).map((review) => (
          <li key={review.id} className="text-sm">{review.rating} Sterne · {review.status} · {review.comment}</li>
        ))}
      </ul>
    </div>
  );
}
