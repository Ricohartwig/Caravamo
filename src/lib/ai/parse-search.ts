import { z } from "zod";
import {
  sanitizeSearchFilters,
  searchFilterSchema,
  serializeSearchFilters,
  type SearchFilters,
} from "@/lib/search/schema";

export const naturalSearchSchema = searchFilterSchema.pick({
  category: true,
  body: true,
  maxLength: true,
  maxPrice: true,
  maxGvw: true,
  beds: true,
  heating: true,
  drivetrain: true,
  features: true,
  profil: true,
  city: true,
  make: true,
  sleeps: true,
});

export type NaturalSearchFilters = z.infer<typeof naturalSearchSchema>;

const BODY_WORDS: Array<[RegExp, string]> = [
  [/kastenwagen/i, "kastenwagen"],
  [/teilintegriert/i, "teilintegriert"],
  [/vollintegriert/i, "vollintegriert"],
  [/alkoven/i, "alkoven"],
];

export function parseNaturalSearch(text: string): SearchFilters {
  const draft: Record<string, unknown> = { features: [], exclude: [], equipment: [] };
  const features: string[] = [];

  if (/wohnwagen|caravan/i.test(text)) draft.category = "caravan";
  else if (/wohnmobil|kastenwagen|camper/i.test(text)) draft.category = "motorhome";

  for (const [pattern, body] of BODY_WORDS) {
    if (pattern.test(text)) draft.body = body;
  }

  const length = text.match(/bis\s+(\d+(?:[.,]\d+)?)\s*m\b/i);
  if (length) draft.maxLength = Math.round(Number(length[1].replace(",", ".")) * 100);

  const price = text.match(/bis\s+([\d.]+)\s*€/i) ?? text.match(/bis\s+([\d.]+)\s*euro/i);
  if (price) draft.maxPrice = Number(price[1].replace(/\./g, ""));

  const gvw = text.match(/bis\s+([\d.]+)\s*kg/i);
  if (gvw) draft.maxGvw = Number(gvw[1].replace(/\./g, ""));

  if (/einzelbett/i.test(text)) {
    draft.beds = "einzelbett";
    features.push("einzelbetten");
  }
  if (/stockbett/i.test(text)) features.push("stockbett");
  if (/dieselheizung|diesel-heizung/i.test(text)) {
    draft.heating = "dieselheizung";
    features.push("dieselheizung");
  }
  if (/allrad|4x4|4×4/i.test(text)) {
    draft.drivetrain = "4x4";
    features.push("allrad");
  }
  if (/hund/i.test(text)) draft.profil = "hund";
  if (/familie/i.test(text)) draft.profil = "familie";

  const city = text.match(/\bin\s+([A-ZÄÖÜ][a-zäöüß-]+)/);
  if (city) draft.city = city[1];

  draft.features = features;
  const parsed = naturalSearchSchema.safeParse(draft);
  const filters = searchFilterSchema.parse({
    ...(parsed.success ? parsed.data : {}),
    features: parsed.success ? parsed.data.features : [],
  });
  return sanitizeSearchFilters(filters);
}

export function naturalSearchPath(filters: SearchFilters) {
  const params = serializeSearchFilters(filters);
  const query = params.toString();
  return query ? `/suche?${query}` : "/suche";
}
