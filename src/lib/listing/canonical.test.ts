import { describe, expect, it } from "vitest";
import { buildCanonicalListing } from "@/lib/listing/canonical";
import { listingToFeedRecord, renderGvaCsv, renderGvaXml } from "@/lib/listing/feed";
import { diagnoseListing } from "@/lib/listing/validate";
import { buildVehicleJsonLd } from "@/lib/vdp/jsonld";
import type { VehicleDetail } from "@/lib/vehicle-detail";

const media = [
  {
    url: "https://cdn.example/full.webp",
    widthPx: 1600,
    heightPx: 1200,
    gvaCompliant: true,
    isPrimary: true,
  },
];

describe("GVA consistency triangle", () => {
  it("lässt Kilometer beim Wohnwagen weg und markiert Verkauf als out_of_stock", () => {
    const listing = buildCanonicalListing({
      id: "caravan-1",
      slug: "hobby-1",
      category: "caravan",
      status: "sold",
      condition: "used",
      make: "Hobby",
      model: "Excellent",
      title: "Hobby Excellent",
      description: "Wohnwagen",
      priceCents: 1890000,
      vin: null,
      modelYear: 2023,
      firstRegistration: "2023-04-01",
      mileageKm: 12000,
      storeCode: "HH-01",
      media,
    });

    expect(listing.mileage).toBeNull();
    expect(listing.mileageKm).toBeNull();
    expect(listing.availability).toBe("out_of_stock");
    expect(listing.price).toBe("18900.00 EUR");
    const record = listingToFeedRecord(listing);
    expect(record.mileage).toBeUndefined();
    expect(record.availability).toBe("out_of_stock");
    expect(renderGvaXml([listing])).toContain("<g:availability>out_of_stock</g:availability>");
    expect(renderGvaCsv([listing])).toContain("out_of_stock");
  });

  it("hält Feed und JSON-LD bei Preis, Titel und Verfügbarkeit gleich", () => {
    const listing = buildCanonicalListing({
      id: "mh-1",
      slug: "poessl-1",
      category: "motorhome",
      status: "active",
      condition: "used",
      make: "Pössl",
      model: "R540",
      title: "Pössl Roadcamp R540",
      description: "Kastenwagen",
      priceCents: 5490000,
      vin: "WV1ZZZTEST",
      modelYear: 2024,
      firstRegistration: "2024-03-01",
      mileageKm: 12400,
      storeCode: "DD-01",
      media,
    });
    const detail = {
      vehicle: {
        id: "mh-1",
        slug: "poessl-1",
        category: "motorhome",
        status: "active",
        condition: "used",
        make: "Pössl",
        model: "R540",
        title: "Pössl Roadcamp R540",
        description: "Kastenwagen",
        price_cents: 5490000,
        vin: "WV1ZZZTEST",
        model_year: 2024,
        first_registration: "2024-03-01",
      },
      motorhome: { mileage_km: 12400 },
      media: [
        {
          id: "m1",
          category: "aussen",
          alt: null,
          thumbUrl: media[0].url,
          fullUrl: media[0].url,
          floorplan: false,
          widthPx: 1600,
          heightPx: 1200,
          gvaCompliant: true,
          isPrimary: true,
        },
      ],
      location: { storeCode: "DD-01" },
      dealer: null,
    } as unknown as VehicleDetail;

    const jsonLd = buildVehicleJsonLd(detail, listing.link);
    const record = listingToFeedRecord(listing);
    expect(jsonLd.name).toBe(record.title);
    expect(jsonLd.offers.price).toBe("54900.00");
    expect(record.price).toBe("54900.00 EUR");
    expect(jsonLd.offers.availability).toBe("https://schema.org/InStock");
    expect(record.mileage).toBe("12400 km");
    expect(jsonLd.mileageFromOdometer?.value).toBe(12400);
  });

  it("meldet fehlende VIN und zu kleine Fotos", () => {
    const listing = buildCanonicalListing({
      id: "x",
      slug: "x",
      category: "motorhome",
      status: "active",
      condition: "used",
      make: "Test",
      model: "Test",
      title: "Test",
      description: "Test",
      priceCents: 100,
      vin: null,
      modelYear: 2020,
      firstRegistration: null,
      mileageKm: 10,
      storeCode: "DD-01",
      media: [],
    });
    const issues = diagnoseListing({
      listing,
      media: [{ widthPx: 400, heightPx: 300, gvaCompliant: false }],
      historyPriceCents: 200,
    });
    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining(["missing_vin", "undersized_photo", "watermark_or_quality", "price_deviation"]),
    );
  });
});
