import { describe, expect, it } from "vitest";
import { caravanMetrics, motorhomeMetrics } from "@/lib/search/metrics";
import type { SearchHit } from "@/lib/search/query-builder";

const base = {
  id: "1",
  slug: "demo",
  offerType: "buy",
  status: "active",
  condition: "used",
  make: "Hobby",
  series: "Excellent",
  model: "560",
  title: "Demo",
  priceCents: 2000000,
  previousPriceCents: null,
  discountPercent: null,
  monthlyRateCents: null,
  vatMode: "diff_25a",
  firstRegistration: "2022-01-01",
  modelYear: 2022,
  mileageKm: 12000,
  enginePowerKw: 103,
  gvwKg: 1800,
  massKg: 1400,
  payloadKg: 400,
  lengthCm: 700,
  widthCm: 230,
  heightCm: 260,
  sleeps: 4,
  beltSeats: 4,
  bodyType: "wohnwagen",
  caravanType: "wohnwagen",
  axles: 1,
  awningLengthCm: 940,
  tempo100: true,
  hailDamage: false,
  accidentStatus: null,
  isExRental: false,
  availableFrom: null,
  bathType: "separate",
  bedTypes: ["einzelbett"],
  licenseHint: "B",
  city: "Dresden",
  postalCode: "01139",
  distanceKm: null,
  dealerName: "Händler",
  dealerSlug: "demo",
  trustBadge: "trusted",
  ratingAvg: 4.5,
  ratingCount: 3,
  lat: null,
  lng: null,
  media: [],
  featureCodes: [],
  marketDeltaCents: null,
  qualityScore: 80,
  hasRoundSeating: true,
} satisfies Omit<SearchHit, "category">;

describe("card metrics", () => {
  it("zeigt bei Wohnwagen keine km- oder PS-Werte", () => {
    const metrics = caravanMetrics({ ...base, category: "caravan" }).join(" ");
    expect(metrics).not.toMatch(/km|PS|kW/);
    expect(metrics).toContain("Umlauf");
  });

  it("zeigt bei Wohnmobilen km und Leistung", () => {
    const metrics = motorhomeMetrics({ ...base, category: "motorhome" }).join(" ");
    expect(metrics).toContain("km");
    expect(metrics).toContain("kW");
  });
});
