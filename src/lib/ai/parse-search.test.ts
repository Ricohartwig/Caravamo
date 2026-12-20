import { describe, expect, it } from "vitest";
import { parseNaturalSearch } from "@/lib/ai/parse-search";
import { embedText, EMBEDDING_DIMS } from "@/lib/ai/embedding";
import { compareBuyVsRent } from "@/lib/tools/buy-vs-rent";
import { buildAmortizationSchedule } from "@/lib/vdp/finance";

describe("natural search parser", () => {
  it("übersetzt den Beispielsatz in sichtbare Filter", () => {
    const filters = parseNaturalSearch(
      "Kastenwagen bis 6 m mit Einzelbetten, Dieselheizung, Allrad, Hund erlaubt, bis 75.000 €",
    );
    expect(filters.category).toBe("motorhome");
    expect(filters.body).toBe("kastenwagen");
    expect(filters.maxLength).toBe(600);
    expect(filters.maxPrice).toBe(75000);
    expect(filters.beds).toBe("einzelbett");
    expect(filters.heating).toBe("dieselheizung");
    expect(filters.features).toEqual(expect.arrayContaining(["einzelbetten", "dieselheizung", "allrad"]));
    expect(filters.profil).toBe("hund");
    expect(filters.maxKm).toBeUndefined();
  });

  it("entfernt Motorfilter bei Wohnwagen", () => {
    const filters = parseNaturalSearch("Wohnwagen mit Allrad und 100.000 km");
    expect(filters.category).toBe("caravan");
    expect(filters.drivetrain).toBeUndefined();
    expect(filters.maxKm).toBeUndefined();
  });
});

describe("embedding and tools", () => {
  it("erzeugt einen normierten Vektor", () => {
    const vector = embedText("Kastenwagen Allrad");
    expect(vector).toHaveLength(EMBEDDING_DIMS);
    const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
    expect(norm).toBeGreaterThan(0.99);
  });

  it("baut einen Tilgungsplan und vergleicht Kauf mit Miete", () => {
    const plan = buildAmortizationSchedule({
      priceCents: 4_500_000,
      downPaymentCents: 500_000,
      months: 12,
      balloonCents: 0,
      annualRate: 0.059,
    });
    expect(plan.rows).toHaveLength(12);
    expect(plan.monthlyCents).toBeGreaterThan(0);
    const comparison = compareBuyVsRent({
      purchaseCents: 5_500_000,
      years: 5,
      residualPercent: 55,
      taxPerYearCents: 20_000,
      insurancePerYearCents: 70_000,
      parkingPerYearCents: 48_000,
      maintenancePerYearCents: 60_000,
      rentalDaysPerYear: 28,
      rentalPricePerDayCents: 12_000,
    });
    expect(comparison.buyTotalCents).toBeGreaterThan(0);
    expect(["kauf", "miete", "gleich"]).toContain(comparison.cheaper);
  });
});
