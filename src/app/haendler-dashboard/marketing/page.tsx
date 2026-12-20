import { startBoostCheckout } from "@/app/actions/billing";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default async function DealerMarketingPage() {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const { data: vehicles } = await session.supabase
    .from("vehicles")
    .select("id, slug, title, vin, status")
    .eq("organization_id", session.organization.id);
  const ids = (vehicles ?? []).map((vehicle) => vehicle.id);
  const { data: media } = ids.length
    ? await session.supabase.from("vehicle_media").select("vehicle_id, width_px, height_px, gva_compliant").in("vehicle_id", ids)
    : { data: [] };
  const { data: reports } = await session.supabase
    .from("gva_validation_reports")
    .select("vehicle_slug, issues, checked_at")
    .eq("organization_id", session.organization.id)
    .order("checked_at", { ascending: false })
    .limit(8);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Marketing und Aushang</h1>
      <p className="text-sm">Boosts laufen über Stripe Checkout mit Karte, Klarna, PayPal oder SEPA.</p>
      <ul className="space-y-3">
        {(vehicles ?? []).map((vehicle) => {
          const photos = (media ?? []).filter((item) => item.vehicle_id === vehicle.id);
          const reasons = [
            !vehicle.vin ? "VIN fehlt" : null,
            photos.some((photo) => !photo.gva_compliant || (photo.width_px ?? 0) < 800 || (photo.height_px ?? 0) < 600) || photos.length === 0
              ? "Auflösung <800×600"
              : null,
          ].filter(Boolean);
          return (
            <li key={vehicle.id} className="border-border rounded-xl border p-3 text-sm">
              <p className="font-medium">{vehicle.title}</p>
              <p>Google Vehicle Ads: {reasons.length ? reasons.join(", ") : "bereit"}</p>
              <a className="underline" href={`/haendler-dashboard/marketing/preisschild?id=${vehicle.id}`}>DIN-A4-Preisschild</a>
              <form action={startBoostCheckout} className="mt-2 flex flex-wrap gap-2">
                <input type="hidden" name="vehicle_id" value={vehicle.id} />
                <Button name="boost" value="top" variant="outline" className="h-11">Top</Button>
                <Button name="boost" value="highlight" variant="outline" className="h-11">Highlight</Button>
                <Button name="boost" value="galerie" variant="outline" className="h-11">Galerie</Button>
              </form>
            </li>
          );
        })}
      </ul>
      <section>
        <h2 className="text-xl font-semibold">Letzte GVA-Prüfung</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {(reports ?? []).length === 0 ? <li>Noch kein Prüfbericht.</li> : null}
          {(reports ?? []).map((report) => (
            <li key={`${report.vehicle_slug}-${report.checked_at}`}>
              {report.vehicle_slug}: {Array.isArray(report.issues) ? `${report.issues.length} Hinweise` : "Bericht"}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Website-Widget</h2>
        <textarea readOnly className="border-input mt-2 min-h-24 w-full rounded-lg border px-3 py-2 text-sm" value={`<iframe src="/embed/haendler/${session.organization.slug}" title="Caravamo Bestand" width="100%" height="640"></iframe>`} />
      </section>
    </div>
  );
}
