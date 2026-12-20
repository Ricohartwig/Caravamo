import { formatSearchDate, labelForValue } from "@/lib/search/labels";

const EXTRA: Record<string, string> = {
  automatic: "Automatik",
  manual: "Schaltgetriebe",
  diesel: "Diesel",
  petrol: "Benzin",
  electric: "Elektro",
  hybrid: "Hybrid",
  fwd: "Frontantrieb",
  rwd: "Heckantrieb",
  awd: "Allrad",
  compact: "Kompaktbad",
  absorption: "Absorber",
  none: "kein Unfall bekannt",
  repaired: "repariert",
  damaged: "beschädigt",
};

export function displayValue(value: string | number | null | undefined) {
  if (value == null || value === "") return "keine Angabe";
  const raw = String(value);
  return EXTRA[raw] ?? labelForValue(raw);
}

export function displayDate(value: string | null | undefined) {
  if (!value) return "keine Angabe";
  return formatSearchDate(value) ?? value;
}

export function isPastDate(value: string | null | undefined, today = new Date()) {
  if (!value) return false;
  const stamp = Date.parse(value.slice(0, 10));
  if (!Number.isFinite(stamp)) return false;
  const end = new Date(today);
  end.setHours(0, 0, 0, 0);
  return stamp < end.getTime();
}
