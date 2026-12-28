import { findPostalCode } from "@/lib/geo";
import { isCountry } from "@/lib/vehicle";

/** Ortsname zu einer PLZ für das Inserats- und Händlerformular. */
export function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const land = q.get("land");
  const hit = isCountry(land) ? findPostalCode(land, (q.get("plz") ?? "").slice(0, 5)) : null;
  return Response.json({ place: hit?.place ?? null }, { headers: { "Cache-Control": "public, max-age=86400" } });
}
