import Link from "next/link";
import { ReportModal } from "@/components/vdp/report-modal";
import { formatEuroFromCents } from "@/lib/format";
import type { VehicleDetail } from "@/lib/vehicle-detail";

export function LegalSimilar({
  detail,
  slug,
  vatLabel,
}: {
  detail: VehicleDetail;
  slug: string;
  vatLabel: string;
}) {
  const sold = detail.vehicle.status === "sold";
  return (
    <section className="mt-8 space-y-3">
      <h2 className="text-xl font-semibold">Recht, Meldung und Ähnliches</h2>
      <p className="text-sm">
        Preisangabe {formatEuroFromCents(detail.vehicle.price_cents)}, Steuerstatus: {vatLabel}. Die Finanzierung ist ein unverbindliches Rechenbeispiel.
      </p>
      <ReportModal slug={slug} />
      <h3 className="font-medium">Ähnliche Fahrzeuge</h3>
      {detail.similar.length > 0 ? (
        <ul className="space-y-1">
          {detail.similar.map((item) => (
            <li key={item.slug}>
              <Link href={`/fahrzeug/${item.slug}`}>{item.title}</Link>
              {" · "}
              <span className="tabular-nums" data-numeric>
                {formatEuroFromCents(item.priceCents)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm">Keine ähnlichen Fahrzeuge gefunden.</p>
      )}
      <a href={`/api/vehicles/${detail.vehicle.id}/expose-pdf?slug=${slug}&kind=checkliste`}>
        Besichtigungs-Checkliste PDF
      </a>
      <h3 className="font-medium">Fragen</h3>
      <p>Ist das Fahrzeug noch verfügbar? {sold ? "Nein, es ist verkauft." : "Ja, es ist inseriert."}</p>
      <p>Welche Führerscheinklasse gilt? In Deutschland derzeit Klasse B bis 3.500 kg.</p>
    </section>
  );
}
