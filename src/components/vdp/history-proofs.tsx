import { displayDate, displayValue, isPastDate } from "@/lib/vdp/labels";
import type { VehicleDetail } from "@/lib/vehicle-detail";

export function HistoryProofs({ detail }: { detail: VehicleDetail }) {
  const vehicle = detail.vehicle;
  const defects = detail.media.filter((item) => item.category === "maengel");
  return (
    <section className="mt-8 space-y-2">
      <h2 className="text-xl font-semibold">Historie, Zustand und Nachweise</h2>
      <p>HU/AU bis {displayDate(vehicle.hu_au_valid_until)}</p>
      <p>
        G 607 gültig bis {displayDate(vehicle.g607_valid_until)}. Eine fehlende Gasprüfung kann 15–60 € kosten.
        {isPastDate(vehicle.g607_valid_until) ? " Die hinterlegte Gasprüfung ist abgelaufen." : ""}
      </p>
      <p>
        Dichtigkeitsprüfung bis {displayDate(vehicle.damp_test_valid_until)} · Garantie {vehicle.warranty_months ?? 0} Monate
      </p>
      <p>
        Scheckheft: {vehicle.service_book ? "ja" : "keine Angabe"} · Vorbesitzer: {vehicle.owners_count ?? "–"}
      </p>
      <p>
        Mietrückläufer: {vehicle.is_ex_rental ? "ja" : "nein"} · Unfall: {displayValue(vehicle.accident_status)} · Hagel: {vehicle.hail_damage ? "ja" : "nein"} · Feuchtigkeit: {vehicle.moisture_damage ? "ja" : "nein"}
      </p>
      {defects.length > 0 ? (
        <ul className="list-disc pl-5 text-sm">
          {defects.map((item) => (
            <li key={item.id}>{item.alt ?? "Zustandsfoto"}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm">Keine gesonderten Mängelfotos hinterlegt.</p>
      )}
      <div className="flex flex-wrap gap-3 text-sm">
        {detail.documents.map((document) => (
          <a key={document.id} href={`/api/vehicles/${vehicle.id}/documents/${document.id}`}>
            {document.label ?? document.docType}
          </a>
        ))}
      </div>
    </section>
  );
}
