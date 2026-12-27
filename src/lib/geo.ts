import "server-only";
import plz from "@/data/plz.json";
import type { Country } from "./vehicle";

type Entry = [place: string, lat: number, lng: number];
const data = plz as unknown as Record<Country, Record<string, Entry>>;

export function findPostalCode(country: Country, code: string) {
  const hit = data[country]?.[code.trim()];
  return hit ? { country, postalCode: code.trim(), place: hit[0], lat: hit[1], lng: hit[2] } : null;
}

/** Fünfstellig ist Deutschland. Vierstellig kann Österreich oder die Schweiz sein, dann entscheidet `prefer`. */
export function guessPostalCode(code: string, prefer?: Country) {
  const c = code.trim();
  if (c.length === 5) return findPostalCode("DE", c);
  if (c.length !== 4) return null;
  const order: Country[] = prefer === "CH" ? ["CH", "AT"] : ["AT", "CH"];
  for (const country of order) {
    const hit = findPostalCode(country, c);
    if (hit) return hit;
  }
  return null;
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const r = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}
