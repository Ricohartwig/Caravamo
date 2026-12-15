import {
  manufacturerHref,
  manufacturerLogoPath,
  manufacturerWebsiteUrl,
  type Manufacturer,
} from "@/lib/manufacturers";
import { resolveManufacturerContent } from "@/lib/manufacturer-profiles";
import { absoluteUrl } from "@/lib/site";
import type { OfferCard } from "@/lib/published-listings";

export function manufacturerJsonLd(
  manufacturer: Manufacturer,
  offers: readonly OfferCard[],
  total: number,
): Record<string, unknown> {
  const content = resolveManufacturerContent(manufacturer);
  const path = manufacturerHref(manufacturer);
  const website = manufacturerWebsiteUrl(manufacturer);
  const itemList =
    offers.length > 0
      ? {
          "@type": "ItemList",
          name: `Aktuelle ${manufacturer.name}-Inserate auf Caravamo`,
          numberOfItems: total,
          itemListElement: offers.slice(0, 12).map((offer, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteUrl(`/fahrzeug/${offer.id}`),
            name: offer.title,
          })),
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Brand",
        name: manufacturer.name,
        description: content.seoBody,
        url: absoluteUrl(path),
        logo: absoluteUrl(manufacturerLogoPath(manufacturer)),
        ...(website ? { sameAs: [website] } : {}),
        ...(content.founded || content.headquarters
          ? {
              slogan: content.headline,
            }
          : {}),
      },
      {
        "@type": "CollectionPage",
        name: content.headline,
        description: content.history,
        url: absoluteUrl(path),
        about: { "@type": "Brand", name: manufacturer.name },
        ...(itemList ? { mainEntity: itemList } : {}),
      },
    ],
  };
}

export function brandsIndexJsonLd(manufacturers: readonly Manufacturer[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Wohnmobil- und Wohnwagen-Hersteller",
    description:
      "Übersicht wichtiger Camper-Hersteller auf Caravamo – mit Markenseiten, Hintergrundinfos und aktuellen Inseraten.",
    url: absoluteUrl("/marken"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: manufacturers.length,
      itemListElement: manufacturers.slice(0, 40).map((manufacturer, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(manufacturerHref(manufacturer)),
        name: manufacturer.name,
      })),
    },
  };
}
