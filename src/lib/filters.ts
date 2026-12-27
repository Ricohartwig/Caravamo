import { isBed, isCategory, isCountry, isFeature, type Bed, type Category, type Condition, type Country, type Feature, type Gearbox } from "./vehicle";

/** Suchfilter leben vollständig in der URL: teilbar, für Suchmaschinen lesbar, zurück-Taste funktioniert. */
export type Filters = {
  q?: string;
  typ: Category[];
  bett: Bed[];
  extras: Feature[];
  marke?: string;
  preisVon?: number;
  preisBis?: number;
  gewichtBis?: number;
  schlafplaetze?: number;
  sitzplaetze?: number;
  laengeBis?: number;
  hoeheBis?: number;
  breiteBis?: number;
  jahrVon?: number;
  kmBis?: number;
  kwVon?: number;
  getriebe?: Gearbox;
  zustand?: Condition;
  anbieter?: "private" | "dealer";
  land?: Country;
  plz?: string;
  umkreis?: number;
  mwst?: boolean;
  hu?: boolean;
  gas?: boolean;
  waehrung?: "CHF";
  sort: Sort;
  seite: number;
};

export const SORTS = {
  empfohlen: "Empfohlen",
  neu: "Neueste zuerst",
  preis: "Preis aufsteigend",
  "preis-ab": "Preis absteigend",
  km: "Kilometerstand",
  jahr: "Baujahr, jüngste zuerst",
  entfernung: "Entfernung",
} as const;
export type Sort = keyof typeof SORTS;

export type RawParams = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : (v ?? "").split(",")).map((s) => s.trim()).filter(Boolean);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const int = (v: string | string[] | undefined, min: number, max: number) => {
  const n = Number.parseInt(one(v) ?? "", 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

export function parseFilters(p: RawParams): Filters {
  const sort = one(p.sort);
  const plz = one(p.plz)?.replace(/\D/g, "").slice(0, 5);
  return {
    q: one(p.q)?.slice(0, 80),
    typ: list(p.typ).filter(isCategory),
    bett: list(p.bett).filter(isBed),
    extras: list(p.extras).filter(isFeature),
    marke: one(p.marke)?.slice(0, 60),
    preisVon: int(p.preisVon, 0, 5_000_000),
    preisBis: int(p.preisBis, 0, 5_000_000),
    gewichtBis: int(p.gewichtBis, 300, 20_000),
    schlafplaetze: int(p.schlafplaetze, 1, 12),
    sitzplaetze: int(p.sitzplaetze, 1, 12),
    laengeBis: int(p.laengeBis, 200, 1500),
    hoeheBis: int(p.hoeheBis, 120, 420),
    breiteBis: int(p.breiteBis, 120, 300),
    jahrVon: int(p.jahrVon, 1950, 2100),
    kmBis: int(p.kmBis, 0, 2_000_000),
    kwVon: int(p.kwVon, 1, 1000),
    getriebe: one(p.getriebe) === "automatik" ? "automatik" : one(p.getriebe) === "schaltung" ? "schaltung" : undefined,
    zustand: one(p.zustand) === "neu" ? "neu" : one(p.zustand) === "gebraucht" ? "gebraucht" : undefined,
    anbieter: one(p.anbieter) === "dealer" ? "dealer" : one(p.anbieter) === "private" ? "private" : undefined,
    land: isCountry(one(p.land)) ? (one(p.land) as Country) : undefined,
    plz: plz && plz.length >= 4 ? plz : undefined,
    umkreis: int(p.umkreis, 1, 1000),
    mwst: one(p.mwst) === "1" || undefined,
    hu: one(p.hu) === "1" || undefined,
    gas: one(p.gas) === "1" || undefined,
    waehrung: one(p.waehrung) === "CHF" ? "CHF" : undefined,
    sort: sort && sort in SORTS ? (sort as Sort) : "empfohlen",
    seite: int(p.seite, 1, 500) ?? 1,
  };
}

export function filtersToQuery(f: Partial<Filters>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(f)) {
    if (value === undefined || value === "" || value === false) continue;
    if (Array.isArray(value)) { if (value.length) q.set(key, value.join(",")); }
    else if (value === true) q.set(key, "1");
    else if (key === "sort" && value === "empfohlen") continue;
    else if (key === "seite" && value === 1) continue;
    else q.set(key, String(value));
  }
  return q.toString().replaceAll("%2C", ",");
}

export const searchHref = (f: Partial<Filters>) => {
  const q = filtersToQuery(f);
  return q ? `/suche?${q}` : "/suche";
};
