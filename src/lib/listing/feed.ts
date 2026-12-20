import type { CanonicalListing } from "@/lib/listing/canonical";

export const GVA_FEED_FIELDS = [
  "id",
  "vin",
  "title",
  "description",
  "link",
  "image_link",
  "additional_image_link",
  "price",
  "availability",
  "condition",
  "brand",
  "model",
  "year",
  "mileage",
  "store_code",
  "vehicle_fulfillment",
] as const;

export function listingToFeedRecord(listing: CanonicalListing) {
  const record: Record<string, string> = {
    id: listing.id,
    title: listing.title,
    description: listing.description,
    link: listing.link,
    availability: listing.availability,
    condition: listing.condition,
    brand: listing.brand,
    model: listing.model,
    vehicle_fulfillment: listing.vehicleFulfillment,
  };
  if (listing.vin) record.vin = listing.vin;
  if (listing.imageLink) record.image_link = listing.imageLink;
  if (listing.additionalImageLinks.length > 0) {
    record.additional_image_link = listing.additionalImageLinks.join(",");
  }
  if (listing.price) record.price = listing.price;
  if (listing.year != null) record.year = String(listing.year);
  if (listing.category !== "caravan" && listing.mileage) record.mileage = listing.mileage;
  if (listing.storeCode) record.store_code = listing.storeCode;
  return record;
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function renderGvaXml(listings: CanonicalListing[]) {
  const items = listings
    .map((listing) => {
      const record = listingToFeedRecord(listing);
      const fields = GVA_FEED_FIELDS.flatMap((field) => {
        const value = record[field];
        if (!value) return [];
        return [`    <g:${field}>${escapeXml(value)}</g:${field}>`];
      });
      return `  <item>\n${fields.join("\n")}\n  </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Caravamo Google Vehicle Ads</title>
    <link>${escapeXml(listings[0]?.link ? new URL(listings[0].link).origin : "https://caravamo.example")}</link>
    <description>Fahrzeugbestand für Google Merchant Center</description>
${items}
  </channel>
</rss>
`;
}

function csvCell(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export function renderGvaCsv(listings: CanonicalListing[]) {
  const header = GVA_FEED_FIELDS.join(",");
  const lines = listings.map((listing) => {
    const record = listingToFeedRecord(listing);
    return GVA_FEED_FIELDS.map((field) => csvCell(record[field] ?? "")).join(",");
  });
  return `${[header, ...lines].join("\n")}\n`;
}
