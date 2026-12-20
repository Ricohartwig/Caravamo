export function formatEuroFromCents(cents: number | null | undefined): string {
  if (cents == null) {
    return "Preis auf Anfrage";
  }
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatKm(km: number | null | undefined): string | null {
  if (km == null) {
    return null;
  }
  return `${new Intl.NumberFormat("de-DE").format(km)} km`;
}

export function formatKw(kw: number | null | undefined): string | null {
  if (kw == null) {
    return null;
  }
  const ps = Math.round(kw * 1.35962);
  return `${kw} kW / ${ps} PS`;
}

export function formatLengthMeters(
  lengthCm: number | null | undefined,
): string | null {
  if (lengthCm == null) {
    return null;
  }
  return `${(lengthCm / 100).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} m`;
}

export function formatKg(kg: number | null | undefined): string | null {
  if (kg == null) {
    return null;
  }
  return `${new Intl.NumberFormat("de-DE").format(kg)} kg`;
}

export function formatHours(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return "keine Angabe";
  }
  const labels: Record<string, string> = {
    mo_fr: "Mo–Fr",
    sa: "Sa",
    so: "So",
  };
  const parts = Object.entries(value as Record<string, unknown>)
    .filter((entry): entry is [string, string] => typeof entry[1] === "string")
    .map(([key, hours]) => `${labels[key] ?? key}: ${hours}`);
  return parts.join(" · ") || "keine Angabe";
}

export function serviceLabel(service: string): string {
  switch (service) {
    case "verkauf":
      return "Verkauf";
    case "werkstatt":
      return "Werkstatt";
    case "g607":
      return "G 607";
    default:
      return service;
  }
}

export function categoryLabel(category: string | null | undefined): string {
  switch (category) {
    case "motorhome":
      return "Wohnmobil";
    case "caravan":
      return "Wohnwagen";
    case "cabin":
      return "Wohnkabine";
    case "mobile_home":
      return "Mobilheim";
    default:
      return "Fahrzeug";
  }
}
