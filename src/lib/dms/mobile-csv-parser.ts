export type DmsProvider = "mobile_de" | "syscara" | "caracamp";

export type FeatureMapping = {
  code: string;
  appliesTo: string[];
  dmsMapping: Record<string, string>;
};

export type ParsedImportRow = {
  line: number;
  externalId: string;
  category: "motorhome" | "caravan" | null;
  make: string;
  model: string;
  title: string;
  priceCents: number | null;
  firstRegistration: string | null;
  mileageKm: number | null;
  powerKw: number | null;
  fuel: string | null;
  transmission: string | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  gvwKg: number | null;
  sleeps: number | null;
  description: string;
  images: string[];
  featureCodes: string[];
  corrections: string[];
  errors: string[];
};

export type ImportPreviewStatus = "new" | "updated" | "unchanged" | "error";

const MOTOR_KEYS = ["leistung_kw", "kraftstoff", "getriebe", "kilometer"] as const;

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (char === delimiter && !quoted) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

function detectDelimiter(header: string): string {
  const semicolons = (header.match(/;/g) ?? []).length;
  const commas = (header.match(/,/g) ?? []).length;
  return semicolons >= commas ? ";" : ",";
}

function numberOrNull(value: string | undefined): number | null {
  if (!value) return null;
  const normalized = value.replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, "");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function detectCategory(raw: string): "motorhome" | "caravan" | null {
  const value = raw.toLowerCase();
  if (/(wohnwagen|caravan|wohnanh)/.test(value)) return "caravan";
  if (/(wohnmobil|motorhome|kastenwagen|alkoven|teilintegriert|vollintegriert|camper)/.test(value)) {
    return "motorhome";
  }
  return null;
}

function normalizeFuel(value: string): string {
  const lower = value.toLowerCase();
  if (lower.includes("diesel")) return "diesel";
  if (lower.includes("benzin") || lower.includes("gasolina") || lower.includes("petrol")) return "petrol";
  if (lower.includes("elektro") || lower.includes("electric")) return "electric";
  return value;
}

export function mapFeatureCodes(
  tokens: string[],
  category: "motorhome" | "caravan",
  features: FeatureMapping[],
  provider: DmsProvider = "mobile_de",
): string[] {
  const codes = new Set<string>();
  for (const token of tokens) {
    const needle = token.trim().toLowerCase();
    if (!needle) continue;
    const match = features.find((feature) => {
      if (!feature.appliesTo.includes(category) && feature.appliesTo.length > 0) return false;
      const mapped = feature.dmsMapping[provider]?.toLowerCase();
      return mapped === needle || feature.code === needle;
    });
    if (match) codes.add(match.code);
  }
  return [...codes];
}

export function applyColumnMapping(csv: string, mapping: Record<string, string>): string {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/);
  if (lines.length === 0) return csv;
  const delimiter = (lines[0]?.match(/;/g) ?? []).length >= (lines[0]?.match(/,/g) ?? []).length ? ";" : ",";
  const headers = (lines[0] ?? "").split(delimiter).map((header) => {
    const key = header.trim();
    return mapping[key] || mapping[key.toLowerCase()] || key;
  });
  return [headers.join(delimiter), ...lines.slice(1)].join("\n");
}

export function buildImportLogDetails(rows: ParsedImportRow[]) {
  return {
    rows: rows.map((row) => ({
      line: row.line,
      externalId: row.externalId,
      errors: row.errors,
      corrections: row.corrections,
      category: row.category,
    })),
  };
}

export function parseMobileCsv(
  csv: string,
  features: FeatureMapping[] = [],
  provider: DmsProvider = "mobile_de",
): ParsedImportRow[] {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) return [];
  const delimiter = detectDelimiter(lines[0] ?? "");
  const headers = splitCsvLine(lines[0] ?? "", delimiter).map((header) => header.toLowerCase());

  return lines.slice(1).map((line, index) => {
    const cells = splitCsvLine(line, delimiter);
    const record: Record<string, string> = {};
    headers.forEach((header, cellIndex) => {
      record[header] = cells[cellIndex] ?? "";
    });

    const corrections: string[] = [];
    const errors: string[] = [];
    const category = detectCategory(record.kategorie || record.category || record.fahrzeugart || "");
    if (!category) errors.push("Kategorie fehlt oder ist weder Wohnmobil noch Wohnwagen.");

    let lengthCm = numberOrNull(record.laenge || record.laenge_cm || record.length);
    const lengthUnit = (record.laenge_einheit || record.length_unit || "").toLowerCase();
    if (lengthCm != null && (lengthUnit === "mm" || /mm$/i.test(record.laenge || ""))) {
      corrections.push(`Länge ${lengthCm} mm wurde als Zentimeter gelesen, weil der Wert zu einer Fahrzeuglänge in cm passt.`);
      lengthCm = lengthCm;
    } else if (lengthCm != null && lengthCm > 2000) {
      corrections.push(`Länge ${lengthCm} mm wurde in ${Math.round(lengthCm / 10)} cm umgerechnet.`);
      lengthCm = Math.round(lengthCm / 10);
    }

    let powerKw = numberOrNull(record.leistung_kw || record.kw || record.power);
    let fuel = record.kraftstoff || record.fuel || null;
    let transmission = record.getriebe || record.transmission || null;
    let mileageKm = numberOrNull(record.kilometer || record.mileage);

    if (category === "caravan") {
      const hadMotor = MOTOR_KEYS.some((key) => Boolean(record[key]));
      if (powerKw === 0) {
        corrections.push("0 kW beim Wohnwagen entfernt.");
      } else if (powerKw != null) {
        corrections.push("Motorleistung beim Wohnwagen entfernt.");
      }
      if (fuel) corrections.push(`Kraftstoff „${fuel}“ beim Wohnwagen entfernt.`);
      if (hadMotor || powerKw != null || fuel || transmission || mileageKm != null) {
        powerKw = null;
        fuel = null;
        transmission = null;
        mileageKm = null;
      }
    } else if (fuel) {
      const normalized = normalizeFuel(fuel);
      if (normalized !== fuel && normalized !== fuel.toLowerCase()) {
        corrections.push(`Kraftstoff „${fuel}“ wurde als ${normalized} gelesen.`);
      }
      fuel = normalized;
    }

    const priceEuro = numberOrNull(record.preis || record.price);
    const priceCents = priceEuro == null ? null : Math.round(priceEuro * 100);
    const make = record.marke || record.make || "";
    const model = record.modell || record.model || "";
    const externalId = record.interne_nummer || record.external_id || record.id || "";
    if (!externalId) errors.push("Interne Nummer fehlt.");
    if (!make) errors.push("Marke fehlt.");
    if (!model) errors.push("Modell fehlt.");
    if (priceCents == null) errors.push("Preis fehlt.");
    if (category === "motorhome" && powerKw == null) errors.push("Leistung fehlt beim Wohnmobil.");

    const featureTokens = (record.ausstattung || record.features || "")
      .split(/[|,]/)
      .map((item) => item.trim())
      .filter(Boolean);

    return {
      line: index + 2,
      externalId,
      category,
      make,
      model,
      title: record.titel || record.title || `${make} ${model}`.trim(),
      priceCents,
      firstRegistration: record.erstzulassung || record.first_registration || null,
      mileageKm,
      powerKw,
      fuel,
      transmission,
      lengthCm,
      widthCm: numberOrNull(record.breite || record.width),
      heightCm: numberOrNull(record.hoehe || record.height),
      gvwKg: numberOrNull(record.zgg || record.gvw),
      sleeps: numberOrNull(record.schlafplaetze || record.sleeps),
      description: record.beschreibung || record.description || "",
      images: (record.bilder || record.images || "").split(/[|,]/).map((item) => item.trim()).filter(Boolean),
      featureCodes: category ? mapFeatureCodes(featureTokens, category, features, provider) : [],
      corrections,
      errors,
    };
  });
}

export function previewStatus(
  row: ParsedImportRow,
  existing: { priceCents: number | null; title: string } | null,
): ImportPreviewStatus {
  if (row.errors.length > 0 || !row.category) return "error";
  if (!existing) return "new";
  if (existing.priceCents === row.priceCents && existing.title === row.title) return "unchanged";
  return "updated";
}

export function importErrorCsv(rows: ParsedImportRow[]): string {
  const header = "zeile;interne_nummer;fehler;korrekturen";
  const body = rows
    .filter((row) => row.errors.length > 0 || row.corrections.length > 0)
    .map((row) =>
      [row.line, row.externalId, row.errors.join(" | "), row.corrections.join(" | ")]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(";"),
    );
  return [header, ...body].join("\n");
}
