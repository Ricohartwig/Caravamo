import { money, tonnes } from "./format";
import type { Filters } from "./filters";
import { BEDS, CATEGORIES, CONDITIONS, COUNTRIES, FEATURES, GEARBOXES } from "./vehicle";

/** Übersetzt aktive Filter in entfernbare Chips. */
export function activeChips(f: Filters): { label: string; next: Partial<Filters> }[] {
  const chips: { label: string; next: Partial<Filters> }[] = [];
  const add = (label: string, patch: Partial<Filters>) => chips.push({ label, next: { ...f, seite: 1, ...patch } });
  const cur = f.waehrung ?? "EUR";
  if (f.q) add(`„${f.q}“`, { q: undefined });
  f.typ.forEach((t) => add(CATEGORIES[t].label, { typ: f.typ.filter((x) => x !== t) }));
  f.bett.forEach((t) => add(BEDS[t].label, { bett: f.bett.filter((x) => x !== t) }));
  if (f.marke) add(f.marke, { marke: undefined });
  if (f.preisVon) add(`ab ${money(f.preisVon, cur)}`, { preisVon: undefined });
  if (f.preisBis) add(`bis ${money(f.preisBis, cur)}`, { preisBis: undefined });
  if (f.gewichtBis) add(`bis ${tonnes(f.gewichtBis)}`, { gewichtBis: undefined });
  if (f.schlafplaetze) add(`ab ${f.schlafplaetze} Schlafplätze`, { schlafplaetze: undefined });
  if (f.sitzplaetze) add(`ab ${f.sitzplaetze} Sitzplätze`, { sitzplaetze: undefined });
  if (f.laengeBis) add(`bis ${(f.laengeBis / 100).toLocaleString("de-DE")} m lang`, { laengeBis: undefined });
  if (f.hoeheBis) add(`bis ${(f.hoeheBis / 100).toLocaleString("de-DE")} m hoch`, { hoeheBis: undefined });
  if (f.breiteBis) add(`bis ${(f.breiteBis / 100).toLocaleString("de-DE")} m breit`, { breiteBis: undefined });
  if (f.jahrVon) add(`ab ${f.jahrVon}`, { jahrVon: undefined });
  if (f.kmBis) add(`bis ${f.kmBis.toLocaleString("de-DE")} km`, { kmBis: undefined });
  if (f.kwVon) add(`ab ${f.kwVon} kW`, { kwVon: undefined });
  if (f.getriebe) add(GEARBOXES[f.getriebe], { getriebe: undefined });
  if (f.zustand) add(CONDITIONS[f.zustand], { zustand: undefined });
  if (f.anbieter) add(f.anbieter === "dealer" ? "Nur Händler" : "Nur privat", { anbieter: undefined });
  if (f.land) add(COUNTRIES[f.land], { land: undefined });
  if (f.plz) add(f.umkreis ? `${f.umkreis} km um ${f.plz}` : `Nähe ${f.plz}`, { plz: undefined, umkreis: undefined, sort: f.sort === "entfernung" ? "empfohlen" : f.sort });
  if (f.mwst) add("MwSt. ausweisbar", { mwst: undefined });
  if (f.hu) add("Gültige HU", { hu: undefined });
  if (f.gas) add("Gültige Gasprüfung", { gas: undefined });
  f.extras.forEach((t) => add(FEATURES[t], { extras: f.extras.filter((x) => x !== t) }));
  return chips;
}
