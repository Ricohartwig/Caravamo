import Link from "next/link";
import { TwoClickMap } from "@/components/maps/two-click-map";
import { formatHours, serviceLabel } from "@/lib/format";
import type { VehicleDetail } from "@/lib/vehicle-detail";

export function DealerTrust({ detail }: { detail: VehicleDetail }) {
  const dealer = detail.dealer;
  const location = detail.location;
  const address = [location?.street, location?.postalCode, location?.city].filter(Boolean).join(", ");
  return (
    <section className="mt-8 space-y-3">
      <h2 className="text-xl font-semibold">Händler und Vertrauen</h2>
      {dealer ? (
        <>
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground flex h-12 w-12 items-center justify-center rounded-full font-semibold" aria-hidden="true">
              {dealer.name.slice(0, 1)}
            </div>
            <div>
              <p className="font-medium">{dealer.name}</p>
              <p className="text-sm">
                {dealer.trustBadge === "trusted" ? "KYBC geprüft" : "Prüfung offen"}
                {dealer.ratingAvg != null
                  ? ` · ${dealer.ratingAvg.toLocaleString("de-DE")} von 5 Sternen`
                  : ""}
                {dealer.avgResponseMinutes != null
                  ? ` · Antwort im Schnitt ${dealer.avgResponseMinutes} Min.`
                  : ""}
              </p>
            </div>
          </div>
          <p>{address || "Adresse folgt"}</p>
          <p className="text-sm">Verkauf: {formatHours(location?.salesHours)}</p>
          <p className="text-sm">Werkstatt: {formatHours(location?.workshopHours)}</p>
          <p className="text-sm">{(location?.services ?? []).map(serviceLabel).join(" · ") || "keine Angabe"}</p>
          <TwoClickMap title="Standort" query={address || location?.city || ""} />
          <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(address || location?.city || "")}`}>
            Anfahrt
          </a>
          <div>
            <Link href={`/haendler/${dealer.slug}`}>Zur Händlerseite</Link>
          </div>
        </>
      ) : (
        <p>Privatanbieter</p>
      )}
    </section>
  );
}
