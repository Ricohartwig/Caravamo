import type { VehicleDetail } from "@/lib/vehicle-detail";

export function buildVehicleJsonLd(detail: VehicleDetail, pageUrl: string) {
  const vehicle = detail.vehicle;
  const sold = vehicle.status === "sold";
  const images = detail.media
    .map((item) => item.fullUrl)
    .filter((item): item is string => Boolean(item));
  const isCaravan = vehicle.category === "caravan";

  const product = {
    "@context": "https://schema.org",
    "@type": isCaravan ? "Product" : "Car",
    name: vehicle.title,
    description: vehicle.description,
    sku: vehicle.slug,
    brand: vehicle.make,
    model: vehicle.model,
    vehicleIdentificationNumber: vehicle.vin,
    itemCondition:
      vehicle.condition === "new"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    ...(isCaravan || detail.motorhome?.mileage_km == null
      ? {}
      : {
          mileageFromOdometer: {
            "@type": "QuantitativeValue",
            value: detail.motorhome.mileage_km,
            unitCode: "KMT",
          },
        }),
    image: images,
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: vehicle.price_cents != null ? (vehicle.price_cents / 100).toFixed(2) : undefined,
      availability: sold
        ? "https://schema.org/SoldOut"
        : "https://schema.org/InStock",
      url: pageUrl,
      seller: detail.dealer
        ? {
            "@type": "AutoDealer",
            name: detail.dealer.name,
            address: detail.location
              ? {
                  "@type": "PostalAddress",
                  streetAddress: detail.location.street,
                  postalCode: detail.location.postalCode,
                  addressLocality: detail.location.city,
                  addressCountry: "DE",
                }
              : undefined,
          }
        : undefined,
    },
  };

  return product;
}

export function buildFaqJsonLd(detail: VehicleDetail) {
  const sold = detail.vehicle.status === "sold";
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Ist das Fahrzeug noch verfügbar?",
        acceptedAnswer: {
          "@type": "Answer",
          text: sold
            ? "Dieses Fahrzeug ist verkauft. Ähnliche Fahrzeuge stehen weiter unten."
            : "Dieses Fahrzeug ist aktuell inseriert.",
        },
      },
      {
        "@type": "Question",
        name: "Welche Führerscheinklasse gilt?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "In Deutschland gilt Klasse B derzeit bis 3.500 kg. Die EU-Regel zu 4,25 t ist noch nicht umgesetzt.",
        },
      },
    ],
  };
}
