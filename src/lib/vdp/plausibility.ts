export type PlausibilityWarning = {
  code: "gvw_mismatch";
  message: string;
};

const MASS_PATTERN =
  /(\d+(?:[.,]\d+)?)\s*(t|to|tonnen|kg)\b/gi;

function toKg(raw: string, unit: string): number | null {
  const value = Number(raw.replace(",", "."));
  if (!Number.isFinite(value)) return null;
  if (unit.toLowerCase() === "kg") return Math.round(value);
  return Math.round(value * 1000);
}

export function findGvwPlausibilityWarnings(
  description: string | null | undefined,
  gvwKg: number | null | undefined,
): PlausibilityWarning[] {
  if (!description || gvwKg == null) return [];
  const warnings: PlausibilityWarning[] = [];
  for (const match of description.matchAll(MASS_PATTERN)) {
    const mentioned = toKg(match[1] ?? "", match[2] ?? "");
    if (mentioned == null) continue;
    if (mentioned >= 2000 && Math.abs(mentioned - gvwKg) >= 200) {
      warnings.push({
        code: "gvw_mismatch",
        message: `Die Beschreibung nennt ${mentioned.toLocaleString("de-DE")} kg, das Datenfeld zulässige Gesamtmasse steht auf ${gvwKg.toLocaleString("de-DE")} kg.`,
      });
    }
  }
  return warnings;
}
