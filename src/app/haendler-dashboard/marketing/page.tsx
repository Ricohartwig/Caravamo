import Link from "next/link";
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

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Marketing und Aushang</h1>
      <p className="text-sm">Boost-Buchung folgt mit Stripe Checkout in Stufe 9. <Link className="underline" href="/haendler-werden">Tarife ansehen</Link></p>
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
            </li>
          );
        })}
      </ul>
      <section>
        <h2 className="text-xl font-semibold">Website-Widget</h2>
        <textarea readOnly className="border-input mt-2 min-h-24 w-full rounded-lg border px-3 py-2 text-sm" value={`<iframe src="/embed/haendler/${session.organization.slug}" title="Caravamo Bestand" width="100%" height="640"></iframe>`} />
      </section>
    </div>
  );
}
