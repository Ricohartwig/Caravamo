import { isListingCategory, listingAudiences, type ListingCategory } from "@/lib/listing-options";
import type { ListingFormInput } from "@/lib/listing-schema";

/** Soft gate before publish/pay — echte Pflichtfelder bleiben in Zod. */
export const PUBLISH_SCORE_THRESHOLD = 55;

export const QUALITY_PHOTO_MIN = 3;
export const QUALITY_PHOTO_GOOD = 6;
export const QUALITY_PHOTO_IDEAL = 8;
export const QUALITY_DESCRIPTION_MIN = 120;
export const QUALITY_DESCRIPTION_GOOD = 280;

export type QualityLevel = "schwach" | "mittel" | "gut" | "stark";

export type QualityItemStatus = "done" | "partial" | "open";

export type QualityGroup =
  | "fotos"
  | "stammdaten"
  | "technik"
  | "beschreibung"
  | "vertrauen"
  | "ausstattung";

export type QualityItem = {
  id: string;
  group: QualityGroup;
  label: string;
  tip: string;
  status: QualityItemStatus;
  weight: number;
  points: number;
  focus?: string;
};

export type ListingQualityLocation = {
  city?: string | null;
  postalCode?: string | null;
};

export type ListingQualityInput = {
  values: Partial<ListingFormInput> | ListingFormInput;
  imageCount: number;
  location?: ListingQualityLocation | null;
};

export type ListingQualityResult = {
  score: number;
  level: QualityLevel;
  levelLabel: string;
  items: QualityItem[];
  doneCount: number;
  openCount: number;
  partialCount: number;
  suggestedTitle: string;
  publishWarning: string | null;
  summary: string;
  groups: { id: QualityGroup; title: string; items: QualityItem[] }[];
};

const groupTitles: Record<QualityGroup, string> = {
  fotos: "Fotos",
  stammdaten: "Stammdaten",
  technik: "Technik & Maße",
  beschreibung: "Beschreibung",
  vertrauen: "Vertrauen & Standort",
  ausstattung: "Ausstattung",
};

const groupOrder: QualityGroup[] = [
  "fotos",
  "stammdaten",
  "technik",
  "beschreibung",
  "vertrauen",
  "ausstattung",
];

export function suggestListingTitle(values: Partial<ListingFormInput> | ListingFormInput): string {
  const brand = text(values.brand);
  const model = text(values.model);
  const year = yearLabel(values);
  const body = text(values.body_type);
  const category = text(values.category);

  const head = [brand, model].filter(Boolean).join(" ").trim();
  if (!head) {
    return category ? `${category} inserieren` : "Noch ohne Titel";
  }

  const extras = [year, shortBody(body)].filter(Boolean);
  return extras.length > 0 ? `${head} · ${extras.join(" · ")}` : head;
}

export function qualityLevel(score: number): QualityLevel {
  if (score >= 85) {
    return "stark";
  }
  if (score >= 70) {
    return "gut";
  }
  if (score >= PUBLISH_SCORE_THRESHOLD) {
    return "mittel";
  }
  return "schwach";
}

export function qualityLevelLabel(level: QualityLevel): string {
  if (level === "stark") {
    return "Sehr stark";
  }
  if (level === "gut") {
    return "Gut";
  }
  if (level === "mittel") {
    return "Ausbaufähig";
  }
  return "Schwach";
}

export function evaluateListingQuality(input: ListingQualityInput): ListingQualityResult {
  const values = input.values;
  const category = text(values.category);
  const items: QualityItem[] = [];

  items.push(photosItem(input.imageCount));
  items.push(identityItem(values));
  items.push(titleItem(values));
  items.push(priceItem(values));
  items.push(yearItem(values));

  if (isAudience(category, listingAudiences.living) || category === "Dachzelt/Faltanhänger") {
    items.push(bodyItem(values, category));
  }

  if (isAudience(category, listingAudiences.living)) {
    items.push(sleepingItem(values));
  }

  items.push(dimensionsItem(values, category));

  if (isAudience(category, listingAudiences.motorhome)) {
    items.push(motorItem(values));
    items.push(mileageItem(values));
  }

  if (isAudience(category, listingAudiences.tent)) {
    items.push(tentItem(values));
  }

  items.push(descriptionItem(values));
  items.push(inspectionItem(values));
  items.push(locationItem(input.location));
  items.push(equipmentItem(values, category));

  const maxPoints = items.reduce((sum, item) => sum + item.weight, 0);
  const earned = items.reduce((sum, item) => sum + item.points, 0);
  const score = maxPoints > 0 ? Math.round((earned / maxPoints) * 100) : 0;
  const level = qualityLevel(score);
  const doneCount = items.filter((item) => item.status === "done").length;
  const partialCount = items.filter((item) => item.status === "partial").length;
  const openCount = items.filter((item) => item.status === "open").length;
  const suggestedTitle = suggestListingTitle(values);

  const groups = groupOrder
    .map((id) => ({
      id,
      title: groupTitles[id],
      items: items.filter((item) => item.group === id),
    }))
    .filter((group) => group.items.length > 0);

  return {
    score,
    level,
    levelLabel: qualityLevelLabel(level),
    items,
    doneCount,
    openCount,
    partialCount,
    suggestedTitle,
    publishWarning:
      score < PUBLISH_SCORE_THRESHOLD
        ? `Dein Qualitäts-Score liegt bei ${score}/100. Mit mehr Fotos und vollständigen Camper-Angaben holst du deutlich mehr Anfragen — veröffentlichen kannst du trotzdem.`
        : null,
    summary: summaryText(score, level, doneCount, items.length, input.imageCount),
    groups,
  };
}

function photosItem(imageCount: number): QualityItem {
  if (imageCount >= QUALITY_PHOTO_IDEAL) {
    return item({
      id: "photos",
      group: "fotos",
      label: "Fotogalerie",
      tip: `${imageCount} Fotos — starke Abdeckung. Ideal sind Außen, Innen, Küche, Bad, Schlafen und Technik.`,
      status: "done",
      weight: 22,
      points: 22,
      focus: "images",
    });
  }

  if (imageCount >= QUALITY_PHOTO_GOOD) {
    return item({
      id: "photos",
      group: "fotos",
      label: "Fotogalerie",
      tip: `${imageCount} Fotos sind gut. Mit ${QUALITY_PHOTO_IDEAL}+ Bildern (auch Detail- und Technikaufnahmen) steigen die Klicks weiter.`,
      status: "done",
      weight: 22,
      points: 18,
      focus: "images",
    });
  }

  if (imageCount >= QUALITY_PHOTO_MIN) {
    return item({
      id: "photos",
      group: "fotos",
      label: "Fotogalerie",
      tip: `${imageCount} Fotos reichen zum Start, ideal sind ${QUALITY_PHOTO_GOOD}–${QUALITY_PHOTO_IDEAL}. Fehlen oft Innenraum, Nasszelle oder Aufbau.`,
      status: "partial",
      weight: 22,
      points: 12,
      focus: "images",
    });
  }

  if (imageCount === 1 || imageCount === 2) {
    return item({
      id: "photos",
      group: "fotos",
      label: "Fotogalerie",
      tip: `Nur ${imageCount} Foto${imageCount === 1 ? "" : "s"} — ohne Innen- und Detailbilder wirkt das Inserat unvollständig. Mindestens ${QUALITY_PHOTO_MIN} empfohlen.`,
      status: "partial",
      weight: 22,
      points: 5,
      focus: "images",
    });
  }

  return item({
    id: "photos",
    group: "fotos",
    label: "Hauptbild & Galerie",
    tip: `Noch kein Foto. Ohne Hauptbild erscheint ein Platzhalter — die meisten Käufer springen ab. Lade mindestens ${QUALITY_PHOTO_MIN} klare Bilder hoch.`,
    status: "open",
    weight: 22,
    points: 0,
    focus: "images",
  });
}

function identityItem(values: Partial<ListingFormInput>): QualityItem {
  const categoryOk = isListingCategory(text(values.category));
  const brandOk = text(values.brand).length >= 2;
  const modelOk = text(values.model).length >= 1;
  const conditionOk = text(values.condition).length > 0;
  const filled = [categoryOk, brandOk, modelOk, conditionOk].filter(Boolean).length;

  if (filled === 4) {
    return item({
      id: "identity",
      group: "stammdaten",
      label: "Fahrzeug-Identität",
      tip: "Art, Marke, Modell und Zustand sind gesetzt — so finden dich Filter und Suche zuverlässig.",
      status: "done",
      weight: 14,
      points: 14,
      focus: "brand",
    });
  }

  if (filled >= 2) {
    return item({
      id: "identity",
      group: "stammdaten",
      label: "Fahrzeug-Identität",
      tip: "Vervollständige Fahrzeugart, Marke, Modell und Zustand. Das sind die wichtigsten Suchfelder.",
      status: "partial",
      weight: 14,
      points: Math.round((filled / 4) * 14),
      focus: !categoryOk ? "category" : !brandOk ? "brand" : !modelOk ? "model" : "condition",
    });
  }

  return item({
    id: "identity",
    group: "stammdaten",
    label: "Fahrzeug-Identität",
    tip: "Starte mit Fahrzeugart, Marke und Modell — ohne diese Angaben bleibt das Inserat unsichtbar in der Suche.",
    status: "open",
    weight: 14,
    points: 0,
    focus: "category",
  });
}

function titleItem(values: Partial<ListingFormInput>): QualityItem {
  const brand = text(values.brand);
  const model = text(values.model);
  const year = yearLabel(values);
  const body = text(values.body_type);
  const rich = Boolean(brand && model && year && body);
  const ok = Boolean(brand && model && (year || body));

  if (rich) {
    return item({
      id: "title",
      group: "stammdaten",
      label: "Aussagekräftiger Titel",
      tip: `Vorschlag: „${suggestListingTitle(values)}“. Marke, Modell, Baujahr und Aufbau sind klar — genau so scannen Käufer Listen.`,
      status: "done",
      weight: 8,
      points: 8,
      focus: "model",
    });
  }

  if (ok) {
    return item({
      id: "title",
      group: "stammdaten",
      label: "Aussagekräftiger Titel",
      tip: `Gut: „${suggestListingTitle(values)}“. Ergänze noch ${year ? "die Aufbauart" : "das Baujahr"}, dann wirkt der Titel noch greifbarer.`,
      status: "partial",
      weight: 8,
      points: 5,
      focus: year ? "body_type" : "year",
    });
  }

  if (brand || model) {
    return item({
      id: "title",
      group: "stammdaten",
      label: "Aussagekräftiger Titel",
      tip: `Aktuell: „${suggestListingTitle(values)}“. Mit Baujahr und Aufbau (z. B. Teilintegriert) steigen Treffer und Vertrauen.`,
      status: "partial",
      weight: 8,
      points: 2,
      focus: "year",
    });
  }

  return item({
    id: "title",
    group: "stammdaten",
    label: "Aussagekräftiger Titel",
    tip: "Der Anzeigetitel entsteht aus Marke, Modell, Baujahr und Aufbau. Fülle diese Felder — der Vorschlag aktualisiert sich live.",
    status: "open",
    weight: 8,
    points: 0,
    focus: "brand",
  });
}

function priceItem(values: Partial<ListingFormInput>): QualityItem {
  const price = text(values.price);
  const tax = text(values.price_tax);
  const valid = /^\d+$/.test(price) && Number(price) >= 1;

  if (valid && tax) {
    return item({
      id: "price",
      group: "stammdaten",
      label: "Preis",
      tip: "Preis und Brutto/Netto sind gesetzt. Klare Preise erzeugen mehr ernsthafte Anfragen.",
      status: "done",
      weight: 8,
      points: 8,
      focus: "price",
    });
  }

  if (valid) {
    return item({
      id: "price",
      group: "stammdaten",
      label: "Preis",
      tip: "Preis steht — bitte noch Brutto oder Netto wählen.",
      status: "partial",
      weight: 8,
      points: 5,
      focus: "price_tax",
    });
  }

  return item({
    id: "price",
    group: "stammdaten",
    label: "Preis",
    tip: "Ohne Verkaufspreis wirkt das Inserat unfertig. Trage den Preis in vollen Euro ein.",
    status: "open",
    weight: 8,
    points: 0,
    focus: "price",
  });
}

function yearItem(values: Partial<ListingFormInput>): QualityItem {
  if (yearLabel(values)) {
    return item({
      id: "year",
      group: "stammdaten",
      label: "Baujahr / EZ",
      tip: "Baujahr oder Erstzulassung hilft Käufern beim Vergleich und verbessert die Sortierung.",
      status: "done",
      weight: 6,
      points: 6,
      focus: "year",
    });
  }

  return item({
    id: "year",
    group: "stammdaten",
    label: "Baujahr / EZ",
    tip: "Bitte Baujahr oder Erstzulassung angeben — eines der am häufigsten gefilterten Felder.",
    status: "open",
    weight: 6,
    points: 0,
    focus: "year",
  });
}

function bodyItem(values: Partial<ListingFormInput>, category: string): QualityItem {
  if (text(values.body_type)) {
    return item({
      id: "body",
      group: "technik",
      label: "Aufbauart",
      tip: `${text(values.body_type)} ist gewählt — entscheidend für Filter wie Kastenwagen, Alkoven oder Vollintegriert.`,
      status: "done",
      weight: 8,
      points: 8,
      focus: "body_type",
    });
  }

  return item({
    id: "body",
    group: "technik",
    label: "Aufbauart",
    tip:
      category === "Wohnmobil"
        ? "Ohne Aufbauart (z. B. Teilintegriert, Kastenwagen) verpasst du die wichtigsten Suchfilter."
        : "Bitte die passende Aufbauart wählen — Käufer filtern danach.",
    status: "open",
    weight: 8,
    points: 0,
    focus: "body_type",
  });
}

function sleepingItem(values: Partial<ListingFormInput>): QualityItem {
  const places = text(values.sleeping_places);
  const beds = Array.isArray(values.bed_types) ? values.bed_types.length : 0;
  const placesOk = /^\d+$/.test(places);

  if (placesOk && beds > 0) {
    return item({
      id: "sleeping",
      group: "technik",
      label: "Schlafplätze & Betten",
      tip: `${places} Schlafplätze mit Bettentyp — ein Kernkriterium für Familien und Paare.`,
      status: "done",
      weight: 8,
      points: 8,
      focus: "sleeping_places",
    });
  }

  if (placesOk) {
    return item({
      id: "sleeping",
      group: "technik",
      label: "Schlafplätze & Betten",
      tip: "Schlafplätze sind da. Ergänze den Bettentyp (Queensbett, Hubbett …) für bessere Treffer.",
      status: "partial",
      weight: 8,
      points: 5,
      focus: "bed_types",
    });
  }

  return item({
    id: "sleeping",
    group: "technik",
    label: "Schlafplätze & Betten",
    tip: "Schlafplätze sind bei Campern Pflicht in der Praxis — viele Suchen starten genau dort.",
    status: "open",
    weight: 8,
    points: 0,
    focus: "sleeping_places",
  });
}

function dimensionsItem(values: Partial<ListingFormInput>, category: string): QualityItem {
  const gross = filledNumber(values.gross_weight_kg);
  const curb = filledNumber(values.curb_weight_kg);
  const length = filledNumber(values.length_cm);
  const width = filledNumber(values.width_cm);
  const height = filledNumber(values.height_cm);
  const count = [gross, curb, length, width, height].filter(Boolean).length;
  const core = gross && length;

  if (count >= 4) {
    return item({
      id: "dimensions",
      group: "technik",
      label: "Maße & Gewichte",
      tip: "Maße und Gewichte sind gut gefüllt — wichtig für Führerschein, Stellplatz und Zuladung.",
      status: "done",
      weight: 8,
      points: 8,
      focus: "gross_weight_kg",
    });
  }

  if (core || count >= 2) {
    return item({
      id: "dimensions",
      group: "technik",
      label: "Maße & Gewichte",
      tip:
        category === "Wohnmobil" || category === "Wohnwagen"
          ? "zGG und Länge helfen schon. Ergänze Leergewicht sowie Breite/Höhe für die Zuladung."
          : "Ergänze die fehlenden Maße und Gewichte — besonders zGG und Länge.",
      status: "partial",
      weight: 8,
      points: 4,
      focus: gross ? "length_cm" : "gross_weight_kg",
    });
  }

  return item({
    id: "dimensions",
    group: "technik",
    label: "Maße & Gewichte",
    tip: "zGG, Leergewicht und Außenmaße fehlen oft — und sind ein häufiger Absagegrund bei ernsthaften Interessenten.",
    status: "open",
    weight: 8,
    points: 0,
    focus: "gross_weight_kg",
  });
}

function motorItem(values: Partial<ListingFormInput>): QualityItem {
  const fuel = text(values.fuel);
  const transmission = text(values.transmission);
  const power = filledNumber(values.power_ps);
  const filled = [Boolean(fuel), Boolean(transmission), power].filter(Boolean).length;

  if (filled === 3) {
    return item({
      id: "motor",
      group: "technik",
      label: "Motor & Antrieb",
      tip: "Kraftstoff, Getriebe und Leistung sind komplett — Standardfilter für Wohnmobile.",
      status: "done",
      weight: 8,
      points: 8,
      focus: "fuel",
    });
  }

  if (filled > 0) {
    return item({
      id: "motor",
      group: "technik",
      label: "Motor & Antrieb",
      tip: "Ergänze Kraftstoff, Getriebe und PS. Ohne Kraftstoff fallen viele Suchfilter aus.",
      status: "partial",
      weight: 8,
      points: Math.round((filled / 3) * 8),
      focus: !fuel ? "fuel" : !transmission ? "transmission" : "power_ps",
    });
  }

  return item({
    id: "motor",
    group: "technik",
    label: "Motor & Antrieb",
    tip: "Für Wohnmobile: Kraftstoff, Getriebe und Leistung eintragen — sonst wirkt die Technik-Sektion leer.",
    status: "open",
    weight: 8,
    points: 0,
    focus: "fuel",
  });
}

function mileageItem(values: Partial<ListingFormInput>): QualityItem {
  if (filledNumber(values.mileage) || text(values.condition) === "Neu") {
    return item({
      id: "mileage",
      group: "technik",
      label: "Kilometerstand",
      tip: "Kilometerstand ist gesetzt bzw. bei Neufahrzeugen nicht nötig.",
      status: "done",
      weight: 4,
      points: 4,
      focus: "mileage",
    });
  }

  return item({
    id: "mileage",
    group: "technik",
    label: "Kilometerstand",
    tip: "Beim Wohnmobil erwarten Käufer den Kilometerstand — bitte eintragen.",
    status: "open",
    weight: 4,
    points: 0,
    focus: "mileage",
  });
}

function tentItem(values: Partial<ListingFormInput>): QualityItem {
  const brake = text(values.brake_system);
  const fabric = text(values.tent_fabric);
  const filled = [Boolean(brake), Boolean(fabric)].filter(Boolean).length;

  if (filled === 2) {
    return item({
      id: "tent",
      group: "technik",
      label: "Zeltanhänger-Details",
      tip: "Bremssystem und Zeltstoff sind angegeben — typische Kaufkriterien in dieser Kategorie.",
      status: "done",
      weight: 6,
      points: 6,
      focus: "brake_system",
    });
  }

  if (filled === 1) {
    return item({
      id: "tent",
      group: "technik",
      label: "Zeltanhänger-Details",
      tip: "Ergänze Bremssystem und Zeltstoff — das unterscheidet Angebote in der Suche.",
      status: "partial",
      weight: 6,
      points: 3,
      focus: brake ? "tent_fabric" : "brake_system",
    });
  }

  return item({
    id: "tent",
    group: "technik",
    label: "Zeltanhänger-Details",
    tip: "Bitte Bremssystem und Material des Zeltstoffs angeben.",
    status: "open",
    weight: 6,
    points: 0,
    focus: "brake_system",
  });
}

function descriptionItem(values: Partial<ListingFormInput>): QualityItem {
  const description = text(values.description);
  const length = description.length;

  if (length >= QUALITY_DESCRIPTION_GOOD) {
    return item({
      id: "description",
      group: "beschreibung",
      label: "Beschreibung",
      tip: `${length} Zeichen — ausführlich genug für Ausstattung, Zustand und Besonderheiten.`,
      status: "done",
      weight: 10,
      points: 10,
      focus: "description",
    });
  }

  if (length >= QUALITY_DESCRIPTION_MIN) {
    return item({
      id: "description",
      group: "beschreibung",
      label: "Beschreibung",
      tip: `${length} Zeichen sind okay. Ab ca. ${QUALITY_DESCRIPTION_GOOD} Zeichen mit Servicehistorie, Ausstattung und Mängeln steigen die Anfragen.`,
      status: "partial",
      weight: 10,
      points: 6,
      focus: "description",
    });
  }

  if (length > 0) {
    return item({
      id: "description",
      group: "beschreibung",
      label: "Beschreibung",
      tip: `Nur ${length} Zeichen — zu kurz. Erzähle von Ausstattung, Reisen, Pflege und was mitverkauft wird (mind. ${QUALITY_DESCRIPTION_MIN}).`,
      status: "partial",
      weight: 10,
      points: 2,
      focus: "description",
    });
  }

  return item({
    id: "description",
    group: "beschreibung",
    label: "Beschreibung",
    tip: "Ohne Text wirken selbst gute Fotos anonym. Beschreibe Aufbau, Ausstattung und Zustand in eigenen Worten.",
    status: "open",
    weight: 10,
    points: 0,
    focus: "description",
  });
}

function inspectionItem(values: Partial<ListingFormInput>): QualityItem {
  const hu = text(values.next_inspection);
  const gas = text(values.next_gas_inspection);
  const filled = [Boolean(hu), Boolean(gas)].filter(Boolean).length;

  if (filled === 2) {
    return item({
      id: "inspection",
      group: "vertrauen",
      label: "HU & Gasprüfung",
      tip: "HU/AU und Gasprüfung (G 607) sind eingetragen — starkes Vertrauenssignal.",
      status: "done",
      weight: 6,
      points: 6,
      focus: "next_inspection",
    });
  }

  if (filled === 1) {
    return item({
      id: "inspection",
      group: "vertrauen",
      label: "HU & Gasprüfung",
      tip: hu
        ? "HU ist gesetzt. Die nächste Gasprüfung (G 607) fehlt noch — für Camper besonders relevant."
        : "Gasprüfung ist gesetzt. Ergänze die nächste HU/AU.",
      status: "partial",
      weight: 6,
      points: 3,
      focus: hu ? "next_gas_inspection" : "next_inspection",
    });
  }

  return item({
    id: "inspection",
    group: "vertrauen",
    label: "HU & Gasprüfung",
    tip: "Termine für HU/AU und Gasprüfung schaffen Vertrauen und reduzieren Rückfragen.",
    status: "open",
    weight: 6,
    points: 0,
    focus: "next_inspection",
  });
}

function locationItem(location: ListingQualityLocation | null | undefined): QualityItem {
  const city = text(location?.city);
  const postal = text(location?.postalCode);
  const ok = Boolean(city && postal);

  if (ok) {
    return item({
      id: "location",
      group: "vertrauen",
      label: "Standort im Profil",
      tip: `${postal} ${city} — Käufer sehen den Standort über dein Profil. Passt.`,
      status: "done",
      weight: 6,
      points: 6,
      focus: "location",
    });
  }

  if (city || postal) {
    return item({
      id: "location",
      group: "vertrauen",
      label: "Standort im Profil",
      tip: "PLZ und Ort im Profil vervollständigen — ohne Standort sortieren viele Suchende das Inserat aus.",
      status: "partial",
      weight: 6,
      points: 3,
      focus: "location",
    });
  }

  return item({
    id: "location",
    group: "vertrauen",
    label: "Standort im Profil",
    tip: "Im Profil fehlen PLZ und Ort. Ergänze sie unter Konto → Profil, damit Interessenten die Entfernung einschätzen.",
    status: "open",
    weight: 6,
    points: 0,
    focus: "location",
  });
}

function equipmentItem(values: Partial<ListingFormInput>, category: string): QualityItem {
  const flags = [
    values.has_awning === true,
    values.has_bike_rack === true,
    values.has_tow_hitch === true,
    values.has_solar === true,
    values.has_inverter === true,
    values.has_dc_charger === true,
    values.has_mover === true,
    values.has_air_suspension === true,
    values.includes_porch === true,
    values.has_kitchen_module === true,
    values.has_crash_sensor === true,
    text(values.heating).length > 0,
    text(values.toilet).length > 0,
    text(values.shower).length > 0,
    text(values.seating_group).length > 0,
    text(values.gas_capacity).length > 0,
    text(values.battery_type).length > 0,
    filledNumber(values.battery_ah),
    Array.isArray(values.climate) && values.climate.length > 0,
    Array.isArray(values.connectivity) && values.connectivity.length > 0,
  ];

  const hits = flags.filter(Boolean).length;
  const living = isAudience(category, listingAudiences.living);

  if (hits >= 5) {
    return item({
      id: "equipment",
      group: "ausstattung",
      label: "Ausstattungs-Highlights",
      tip: `${hits} Ausstattungspunkte gesetzt — Markise, Heizung, Solar & Co. machen das Inserat vergleichbar.`,
      status: "done",
      weight: 8,
      points: 8,
      focus: living ? "heating" : "has_bike_rack",
    });
  }

  if (hits >= 2) {
    return item({
      id: "equipment",
      group: "ausstattung",
      label: "Ausstattungs-Highlights",
      tip: `${hits} Highlights — ergänze Heizung, Sanitär, Autarkie oder Exterieur, damit Filter dich finden.`,
      status: "partial",
      weight: 8,
      points: 4,
      focus: living ? "heating" : "has_awning",
    });
  }

  if (hits === 1) {
    return item({
      id: "equipment",
      group: "ausstattung",
      label: "Ausstattungs-Highlights",
      tip: "Nur ein Ausstattungspunkt. Haken bei Markise, Solar, Heizung oder WC erhöhen Sichtbarkeit in Filtern.",
      status: "partial",
      weight: 8,
      points: 2,
      focus: living ? "heating" : "has_bike_rack",
    });
  }

  return item({
    id: "equipment",
    group: "ausstattung",
    label: "Ausstattungs-Highlights",
    tip: "Noch keine Ausstattung markiert. Schon wenige klare Highlights (Heizung, Markise, Solar) heben dich ab.",
    status: "open",
    weight: 8,
    points: 0,
    focus: living ? "heating" : "has_awning",
  });
}

function summaryText(
  score: number,
  level: QualityLevel,
  doneCount: number,
  total: number,
  imageCount: number,
): string {
  if (level === "stark") {
    return `Score ${score}/100 — sehr stark. ${doneCount} von ${total} Punkten erledigt.`;
  }
  if (level === "gut") {
    return `Score ${score}/100 — gut aufgestellt. Feinschliff bei offenen Punkten bringt noch mehr Anfragen.`;
  }
  if (level === "mittel") {
    return `Score ${score}/100 — ausbaufähig. ${doneCount}/${total} erledigt${imageCount < QUALITY_PHOTO_GOOD ? "; vor allem Fotos lohnen sich." : "."}`;
  }
  return `Score ${score}/100 — noch schwach. Schließe die wichtigsten Lücken (Fotos, Stammdaten, Technik), bevor du schaltest.`;
}

function item(value: QualityItem): QualityItem {
  return value;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function filledNumber(value: unknown): boolean {
  const raw = text(value);
  return /^\d+$/.test(raw);
}

function yearLabel(values: Partial<ListingFormInput>): string {
  const year = text(values.year);
  if (/^\d{4}$/.test(year)) {
    return year;
  }

  const first = text(values.first_registration);
  if (/^\d{4}-\d{2}-\d{2}$/.test(first)) {
    return first.slice(0, 10).slice(0, 4);
  }

  return "";
}

function shortBody(body: string): string {
  if (!body) {
    return "";
  }

  const cut = body.indexOf(" (");
  return cut > 0 ? body.slice(0, cut) : body;
}

function isAudience(category: string, audience: readonly ListingCategory[]): boolean {
  return isListingCategory(category) && audience.includes(category);
}
