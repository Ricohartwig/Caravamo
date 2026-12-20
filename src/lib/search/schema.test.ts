import { describe, expect, it } from "vitest";
import {
  parseSearchParams,
  sanitizeSearchFilters,
  searchSeo,
  serializeSearchFilters,
} from "@/lib/search/schema";

describe("search URL schema", () => {
  it("serialisiert und parst Filter verlustfrei", () => {
    const filters = parseSearchParams({
      category: "motorhome",
      make: "Hymer",
      maxPrice: "50000",
      zip: "01139",
      radius: "50",
      features: "solar,markise",
      exclude: "ohne_hubbett,kein_mietruecklaeufer",
    });
    const again = parseSearchParams(
      Object.fromEntries(serializeSearchFilters(filters).entries()),
    );
    expect(again.category).toBe("motorhome");
    expect(again.make).toBe("Hymer");
    expect(again.maxPrice).toBe(50000);
    expect(again.radius).toBe(50);
    expect(again.features).toEqual(["solar", "markise"]);
    expect(again.exclude).toEqual(["ohne_hubbett", "kein_mietruecklaeufer"]);
  });

  it("bereinigt Motorfilter beim Wechsel auf Wohnwagen", () => {
    const filters = sanitizeSearchFilters(
      parseSearchParams({
        category: "caravan",
        maxKm: "80000",
        minPs: "140",
        fuel: "diesel",
        drivetrain: "awd",
        body: "kastenwagen",
        sort: "km_asc",
        tempo100: "1",
      }),
    );
    expect(filters.maxKm).toBeUndefined();
    expect(filters.minPs).toBeUndefined();
    expect(filters.fuel).toBeUndefined();
    expect(filters.drivetrain).toBeUndefined();
    expect(filters.body).toBeUndefined();
    expect(filters.sort).toBe("relevance");
    expect(filters.tempo100).toBe(true);
    expect(serializeSearchFilters(filters).has("maxKm")).toBe(false);
  });

  it("bildet Faltcaravan auf Wohnwagen-Filter ab", () => {
    const filters = sanitizeSearchFilters(
      parseSearchParams({ category: "caravan", caravanType: "faltcaravan", maxKm: "10000" }),
    );
    expect(filters.category).toBe("caravan");
    expect(filters.caravanType).toBe("faltcaravan");
    expect(filters.maxKm).toBeUndefined();
  });

  it("wendet Ausschluss-Filter an", () => {
    const filters = parseSearchParams({
      exclude: "ohne_hubbett,keine_querbetten",
    });
    expect(filters.exclude).toContain("ohne_hubbett");
    expect(filters.exclude).toContain("keine_querbetten");
  });

  it("setzt noindex bei Mehrfachfiltern und index bei kuratierten Seiten", () => {
    expect(searchSeo(parseSearchParams({ category: "motorhome" })).robots).toBe(
      "index, follow",
    );
    expect(
      searchSeo(parseSearchParams({ category: "motorhome", maxPrice: "40000" }))
        .robots,
    ).toBe("noindex, follow");
    expect(
      searchSeo(parseSearchParams({ category: "caravan" })).canonicalPath,
    ).toBe("/suche?category=caravan");
    expect(
      searchSeo(parseSearchParams({ category: "caravan", tempo100: "1" }))
        .canonicalPath,
    ).toBe("/suche?category=caravan");
  });
});
