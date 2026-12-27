/** Fachliche Stammdaten: eine Quelle für Filter, Wizard, Detailseite und Zeichnungen. */

export const CATEGORIES = {
  kastenwagen: { label: "Kastenwagen", plural: "Kastenwagen", hint: "Ausgebauter Transporter, wendig und alltagstauglich" },
  campingbus: { label: "Campingbus", plural: "Campingbusse", hint: "Kompakt, oft mit Aufstelldach, passt in viele Garagen" },
  teilintegriert: { label: "Teilintegriert", plural: "Teilintegrierte", hint: "Originales Fahrerhaus mit flachem Wohnaufbau" },
  vollintegriert: { label: "Vollintegriert", plural: "Vollintegrierte", hint: "Durchgehende Karosserie mit großer Frontscheibe" },
  alkoven: { label: "Alkoven", plural: "Alkoven", hint: "Festes Bett über dem Fahrerhaus, ideal für Familien" },
  wohnwagen: { label: "Wohnwagen", plural: "Wohnwagen", hint: "Caravan für die Anhängerkupplung" },
} as const;
export type Category = keyof typeof CATEGORIES;

export const BEDS = {
  einzelbetten: { label: "Einzelbetten", hint: "Zwei getrennte Betten, jeder steht einzeln auf" },
  querbett: { label: "Querbett", hint: "Quer im Heck, spart Fahrzeuglänge" },
  queensbett: { label: "Queensbett", hint: "Von drei Seiten zugänglich" },
  hubbett: { label: "Hubbett", hint: "Senkt sich über der Sitzgruppe ab" },
  etagenbett: { label: "Etagenbett", hint: "Zwei Betten übereinander, praktisch mit Kindern" },
} as const;
export type Bed = keyof typeof BEDS;

export const FEATURES = {
  solar: "Solaranlage",
  lifepo4: "LiFePO4-Batterie",
  wechselrichter: "Wechselrichter",
  markise: "Markise",
  ahk: "Anhängerkupplung",
  standheizung: "Standheizung",
  klima: "Klimaanlage im Wohnraum",
  fahrradtraeger: "Fahrradträger",
  dusche: "Dusche",
  toilette: "Toilette",
  winterfest: "Winterfest",
  rueckfahrkamera: "Rückfahrkamera",
  heckgarage: "Heckgarage",
  hubstuetzen: "Hubstützen",
  sat: "Sat-Anlage oder TV",
  mover: "Mover / Rangierhilfe",
} as const;
export type Feature = keyof typeof FEATURES;

export const GEARBOXES = { schaltung: "Schaltgetriebe", automatik: "Automatik" } as const;
export type Gearbox = keyof typeof GEARBOXES;

export const FUELS = { diesel: "Diesel", benzin: "Benzin", elektro: "Elektro", hybrid: "Hybrid" } as const;
export type Fuel = keyof typeof FUELS;

export const CONDITIONS = { neu: "Neufahrzeug", gebraucht: "Gebraucht" } as const;
export type Condition = keyof typeof CONDITIONS;

export const COUNTRIES = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" } as const;
export type Country = keyof typeof COUNTRIES;

export type Currency = "EUR" | "CHF";

export const isCategory = (v: unknown): v is Category => typeof v === "string" && v in CATEGORIES;
export const isBed = (v: unknown): v is Bed => typeof v === "string" && v in BEDS;
export const isFeature = (v: unknown): v is Feature => typeof v === "string" && v in FEATURES;
export const isCountry = (v: unknown): v is Country => typeof v === "string" && v in COUNTRIES;
export const keysOf = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
