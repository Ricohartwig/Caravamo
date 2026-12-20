import { formatKm, formatKw } from "@/lib/format";
import { formatSearchDate, labelForValue } from "@/lib/search/labels";
import type { SearchHit } from "@/lib/search/query-builder";

export function motorhomeMetrics(hit: SearchHit) {
  return [
    hit.condition === "new" ? "Neu" : "Gebraucht",
    hit.bodyType ? labelForValue(hit.bodyType) : null,
    formatSearchDate(hit.firstRegistration) ?? hit.modelYear,
    hit.mileageKm != null ? formatKm(hit.mileageKm) : null,
    hit.gvwKg != null ? `${hit.gvwKg.toLocaleString("de-DE")} kg` : null,
    hit.lengthCm && hit.widthCm && hit.heightCm
      ? `${hit.lengthCm}/${hit.widthCm}/${hit.heightCm} cm`
      : null,
    hit.enginePowerKw != null ? formatKw(hit.enginePowerKw) : null,
  ].filter(Boolean);
}

export function caravanMetrics(hit: SearchHit) {
  return [
    hit.condition === "new" ? "Neu" : "Gebraucht",
    labelForValue(hit.caravanType ?? "wohnwagen"),
    formatSearchDate(hit.firstRegistration) ?? hit.modelYear,
    hit.gvwKg != null ? `${hit.gvwKg.toLocaleString("de-DE")} kg` : null,
    hit.massKg != null ? `${hit.massKg} kg leer` : null,
    hit.lengthCm && hit.widthCm && hit.heightCm
      ? `${hit.lengthCm}/${hit.widthCm}/${hit.heightCm} cm`
      : null,
    hit.awningLengthCm != null ? `Umlauf ${hit.awningLengthCm} cm` : null,
  ].filter(Boolean);
}
