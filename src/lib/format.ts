import type { Currency } from "./vehicle";
import type { Listing } from "./types";

export const money = (value: number, currency: Currency = "EUR") =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);

export const cents = (value: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: value % 100 ? 2 : 0 }).format(value / 100);

export const num = (value: number) => new Intl.NumberFormat("de-DE").format(value);
export const metres = (cm: number) => `${(cm / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`;
export const tonnes = (kg: number) => `${(kg / 1000).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 2 })} t`;
export const monthYear = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
export const day = (iso: string) => new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" });
export const dayTime = (iso: string) => new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
export const ps = (kw: number) => Math.round(kw * 1.35962);
export const plural = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;

export const isTop = (l: Pick<Listing, "topUntil">) => Boolean(l.topUntil && new Date(l.topUntil) > new Date());

/** Rechnet zwischen EUR und CHF um. `eurPerChf` kommt aus getEurPerChf(). */
export function convert(price: number, from: Currency, to: Currency, eurPerChf: number) {
  if (from === to) return price;
  return Math.round(from === "CHF" ? price * eurPerChf : price / eurPerChf);
}
