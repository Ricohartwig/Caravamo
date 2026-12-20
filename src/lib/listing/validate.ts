import { GVA_MIN_HEIGHT, GVA_MIN_WIDTH, type CanonicalListing } from "@/lib/listing/canonical";

export type GvaIssue = {
  code: "missing_vin" | "undersized_photo" | "watermark_or_quality" | "price_deviation" | "missing_image";
  message: string;
};

export type GvaMediaCheck = {
  widthPx: number | null;
  heightPx: number | null;
  gvaCompliant: boolean;
};

export function diagnoseListing(input: {
  listing: CanonicalListing;
  media: GvaMediaCheck[];
  historyPriceCents: number | null;
}): GvaIssue[] {
  const issues: GvaIssue[] = [];
  if (!input.listing.vin) {
    issues.push({ code: "missing_vin", message: "VIN fehlt." });
  }
  if (!input.listing.imageLink) {
    issues.push({ code: "missing_image", message: "Kein GVA-konformes Hauptbild." });
  }
  if (
    input.media.length === 0 ||
    input.media.some(
      (item) => (item.widthPx ?? 0) < GVA_MIN_WIDTH || (item.heightPx ?? 0) < GVA_MIN_HEIGHT,
    )
  ) {
    issues.push({
      code: "undersized_photo",
      message: "Mindestens ein Foto liegt unter 800×600 px.",
    });
  }
  if (input.media.some((item) => !item.gvaCompliant)) {
    issues.push({
      code: "watermark_or_quality",
      message: "Mindestens ein Foto ist nicht als GVA-konform markiert (Wasserzeichen oder Qualität).",
    });
  }
  if (
    input.historyPriceCents != null &&
    input.listing.priceCents != null &&
    input.historyPriceCents !== input.listing.priceCents
  ) {
    issues.push({
      code: "price_deviation",
      message: "Der aktuelle Preis weicht vom letzten Preisverlauf ab.",
    });
  }
  return issues;
}
