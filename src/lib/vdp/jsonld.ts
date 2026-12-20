import type { VehicleDetail } from "@/lib/vehicle-detail";
import { canonicalFromVehicleDetail } from "@/lib/listing/canonical";

export function buildVehicleJsonLd(detail: VehicleDetail, pageUrl: string) {
  const listing = canonicalFromVehicleDetail(detail);
  const vehicle = detail.vehicle;
  const isCaravan = vehicle.category === "caravan";
  const sold = listing?.sold ?? vehicle.status === "sold";

  const product = {
    "@context": "https://schema.org",
    "@type": isCaravan ? "Product" : "Car",
    name: listing?.title ?? vehicle.title,
    description: listing?.description ?? vehicle.description,
    sku: vehicle.slug,
    brand: listing?.brand ?? vehicle.make,
    model: listing?.model ?? vehicle.model,
    vehicleIdentificationNumber: listing?.vin ?? vehicle.vin,
    itemCondition:
      (listing?.condition ?? vehicle.condition) === "new"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    ...(isCaravan || listing?.mileageKm == null
      ? {}
      : {
          mileageFromOdometer: {
            "@type": "QuantitativeValue",
            value: listing.mileageKm,
            unitCode: "KMT",
          },
        }),
    image: listing?.images.length ? listing.images : detail.media.map((item) => item.fullUrl).filter(Boolean),
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: listing?.priceCents != null ? (listing.priceCents / 100).toFixed(2) : undefined,
      availability: sold ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      url: listing?.link ?? pageUrl,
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
