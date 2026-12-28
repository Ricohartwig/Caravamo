import { z } from "zod";
import type { Listing } from "./types";
import { BEDS, CATEGORIES, CONDITIONS, COUNTRIES, FEATURES, FUELS, GEARBOXES, keysOf, type Bed, type Category, type Condition, type Country, type Currency, type Feature, type Fuel, type Gearbox } from "./vehicle";

/** Formularzustand des Inserats-Assistenten. Zahlen bleiben Text, bis sie gespeichert werden. */
export type Draft = {
  category: Category | ""; condition: Condition; make: string; model: string; baseVehicle: string; firstRegistration: string; mileageKm: string; powerKw: string;
  gearbox: Gearbox | ""; fuel: Fuel | ""; emissionClass: string; previousOwners: string; gvwKg: string; massKg: string; sleeps: string; seats: string;
  lengthCm: string; widthCm: string; heightCm: string; beds: Bed[]; features: Feature[]; huUntil: string; gasUntil: string; title: string; description: string;
  price: string; currency: Currency; negotiable: boolean; vatDeductible: boolean; postalCode: string; city: string; country: Country;
};

export function toDraft(l: Listing | null): Draft {
  const s = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));
  const m = (v: string | null | undefined) => s(v).slice(0, 7);
  return {
    category: l?.category ?? "", condition: l?.condition ?? "gebraucht", make: s(l?.make), model: s(l?.model), baseVehicle: s(l?.baseVehicle), firstRegistration: m(l?.firstRegistration),
    mileageKm: s(l?.mileageKm), powerKw: s(l?.powerKw), gearbox: l?.gearbox ?? "", fuel: l?.fuel ?? "", emissionClass: s(l?.emissionClass), previousOwners: s(l?.previousOwners),
    gvwKg: s(l?.gvwKg), massKg: s(l?.massKg), sleeps: s(l?.sleeps), seats: s(l?.seats), lengthCm: s(l?.lengthCm), widthCm: s(l?.widthCm), heightCm: s(l?.heightCm),
    beds: l?.beds ?? [], features: l?.features ?? [], huUntil: m(l?.huUntil), gasUntil: m(l?.gasUntil), title: s(l?.title), description: s(l?.description), price: s(l?.price),
    currency: l?.currency ?? "EUR", negotiable: l?.negotiable ?? false, vatDeductible: l?.vatDeductible ?? false, postalCode: s(l?.postalCode), city: s(l?.city), country: l?.country ?? "DE",
  };
}

const int = (min: number, max: number, message: string) =>
  z.string().trim().transform((v, ctx) => {
    if (!v) return null;
    const n = Number(v.replace(/[.\s]/g, ""));
    if (!Number.isInteger(n) || n < min || n > max) { ctx.addIssue({ code: "custom", message }); return z.NEVER; }
    return n;
  });
const month = (label: string) => z.string().trim().transform((v, ctx) => {
  if (!v) return null;
  if (!/^(19|20)\d\d-(0[1-9]|1[0-2])$/.test(v)) { ctx.addIssue({ code: "custom", message: `Bitte gib ${label} als Monat und Jahr an.` }); return z.NEVER; }
  return `${v}-01`;
});
const text = (max: number, label: string) => z.string().trim().max(max, `${label} darf höchstens ${max} Zeichen haben.`);
const optional = <K extends string>(o: Record<K, unknown>) => z.union([z.literal("").transform(() => null), z.enum(Object.keys(o) as K[])]);

/** Prüft Formate, nicht Vollständigkeit: Entwürfe dürfen Lücken haben. */
export const DraftSchema = z.object({
  category: optional(CATEGORIES), condition: z.enum(keysOf(CONDITIONS)), make: text(60, "Die Marke"), model: text(80, "Das Modell"), baseVehicle: text(80, "Das Basisfahrzeug"),
  firstRegistration: month("die Erstzulassung"), mileageKm: int(0, 2_000_000, "Bitte gib den Kilometerstand als ganze Zahl an."), powerKw: int(1, 1000, "Bitte gib die Leistung in kW an, z. B. 103."),
  gearbox: optional(GEARBOXES), fuel: optional(FUELS), emissionClass: text(30, "Die Schadstoffklasse"), previousOwners: int(0, 30, "Bitte gib eine Zahl zwischen 0 und 30 an."),
  gvwKg: int(300, 20_000, "Bitte gib das Gewicht in Kilogramm an, z. B. 3500."), massKg: int(200, 20_000, "Bitte gib das Gewicht in Kilogramm an, z. B. 2890."),
  sleeps: int(1, 12, "Bitte gib eine Zahl zwischen 1 und 12 an."), seats: int(0, 12, "Bitte gib eine Zahl zwischen 0 und 12 an."),
  lengthCm: int(200, 1500, "Bitte gib die Länge in Zentimetern an, z. B. 599."), widthCm: int(120, 300, "Bitte gib die Breite in Zentimetern an, z. B. 205."), heightCm: int(120, 420, "Bitte gib die Höhe in Zentimetern an, z. B. 261."),
  beds: z.array(z.enum(keysOf(BEDS))), features: z.array(z.enum(keysOf(FEATURES))), huUntil: month("die HU"), gasUntil: month("die Gasprüfung"),
  title: text(90, "Der Titel"), description: text(6000, "Die Beschreibung"), price: int(1, 5_000_000, "Bitte gib den Preis ohne Nachkommastellen an, z. B. 48900."), currency: z.enum(["EUR", "CHF"]),
  negotiable: z.boolean(), vatDeductible: z.boolean(), postalCode: text(10, "Die PLZ"), city: text(80, "Der Ort"), country: z.enum(keysOf(COUNTRIES)),
});
export type DraftErrors = Partial<Record<keyof Draft, string>>;

export function validateDraft(d: Draft) {
  const r = DraftSchema.safeParse(d);
  const errors: DraftErrors = {};
  if (!r.success) for (const i of r.error.issues) errors[i.path[0] as keyof Draft] ??= i.message;
  return { data: r.success ? r.data : null, errors };
}

/** Pflichtangaben zum Veröffentlichen, mit dem Schritt, in dem sie stehen. */
export function missingFields(d: Draft, images: number): { step: number; label: string }[] {
  const list: [boolean, number, string][] = [
    [!d.category, 0, "Fahrzeugtyp"], [!d.make, 0, "Marke"], [!d.model, 0, "Modell"], [d.condition === "gebraucht" && !d.firstRegistration, 0, "Erstzulassung"],
    [!d.sleeps, 1, "Schlafplätze"], [!d.lengthCm, 1, "Länge"], [!d.gvwKg, 1, "Zulässiges Gesamtgewicht"], [images === 0, 3, "Mindestens ein Bild"],
    [!d.title, 4, "Titel"], [!d.price, 4, "Preis"], [!d.postalCode || !d.city, 4, "PLZ und Ort"],
  ];
  return list.filter(([missing]) => missing).map(([, step, label]) => ({ step, label }));
}
