const LABELS: Record<string, string> = {
  category: "Kategorie",
  offer: "Angebot",
  body: "Aufbau",
  caravanType: "Caravan-Typ",
  profil: "Profil",
  available: "Sofort verfügbar",
  minPrice: "Preis ab",
  maxPrice: "Preis bis",
  maxRate: "Rate bis",
  reduced: "Nur reduziert",
  minDiscount: "Rabatt ab",
  vat: "Steuer",
  condition: "Zustand",
  max15: "Max. 15 Jahre",
  yearFrom: "Baujahr ab",
  yearTo: "Baujahr bis",
  modelYear: "Modelljahr",
  maxKm: "Kilometer bis",
  maxOwners: "Vorbesitzer bis",
  serviceBook: "Scheckheft",
  accidentFree: "Unfallfrei",
  noHail: "Ohne Hagelschaden",
  noMoisture: "Ohne Feuchtigkeit",
  country: "Land",
  zip: "PLZ",
  radius: "Umkreis",
  state: "Bundesland",
  city: "Ort",
  routeFrom: "Route Start",
  routeTo: "Route Ziel",
  corridor: "Korridor",
  make: "Marke",
  series: "Baureihe",
  maxLength: "Länge bis",
  maxGvw: "zGG bis",
  minPayload: "Zuladung ab",
  license: "Führerschein",
  sleeps: "Schlafplätze",
  beds: "Bett",
  features: "Ausstattung",
  exclude: "Ausschluss",
  tempo100: "100 km/h",
  heating: "Heizung",
  drivetrain: "Antrieb",
};

const VALUES: Record<string, string> = {
  motorhome: "Wohnmobil",
  caravan: "Wohnwagen",
  cabin: "Wohnkabine",
  mobile_home: "Mobilheim",
  faltcaravan: "Faltcaravan",
  kastenwagen: "Kastenwagen",
  urban_camper: "Urban Camper",
  teilintegriert: "Teilintegriert",
  vollintegriert: "Vollintegriert",
  alkoven: "Alkoven",
  "4x4": "Offroad / 4×4",
  wohnwagen: "Wohnwagen",
  buy: "Kaufen",
  financing: "Finanzierung",
  rent: "Miete",
  new: "Neu",
  used: "Gebraucht",
  mwst_ausweisbar: "MwSt. ausweisbar",
  diff_25a: "§ 25a",
  privat: "Privat",
  hubbett: "Hubbett",
  einzelbett: "Einzelbett",
  querbett: "Querbett",
  separate: "Separates Bad",
  cassette: "Kassette",
  compressor: "Kompressor",
  ohne_hubbett: "ohne Hubbett",
  kein_mietruecklaeufer: "kein Mietrückläufer",
  keine_querbetten: "keine Querbetten",
};

export function labelForFilter(key: string) {
  return LABELS[key] ?? key;
}

export function labelForValue(value: string) {
  return value
    .split(",")
    .map((part) => {
      if (VALUES[part]) return VALUES[part];
      if (/^\d+$/.test(part)) return Number(part).toLocaleString("de-DE");
      return part;
    })
    .join(", ");
}

export function formatSearchDate(value: string | number | null) {
  if (value == null) return null;
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    const [year, month, day] = text.slice(0, 10).split("-");
    return `${day}.${month}.${year}`;
  }
  return text;
}
