import type { MediaVariant } from "@/lib/media-url";

export const MEDIA_CATEGORY_TAGS = [
  "exterior",
  "interior",
  "cab",
  "bath_kitchen",
  "rear_garage",
  "floorplan",
  "defects_details",
] as const;

export type MediaCategoryTag = (typeof MEDIA_CATEGORY_TAGS)[number];

export function isMediaCategoryTag(value: string): value is MediaCategoryTag {
  return (MEDIA_CATEGORY_TAGS as readonly string[]).includes(value);
}

export function vehicleMediaObjectKey(
  vehicleId: string,
  mediaId: string,
  variant: MediaVariant,
  format: "webp" | "avif" = "webp",
): string {
  return `vehicles/${vehicleId}/${mediaId}/${variant}.${format}`;
}

export function vehicleMediaDerivativeKeys(
  vehicleId: string,
  mediaId: string,
): string[] {
  const variants: MediaVariant[] = ["thumb", "card", "full"];
  return variants.flatMap((variant) => [
    vehicleMediaObjectKey(vehicleId, mediaId, variant, "webp"),
    vehicleMediaObjectKey(vehicleId, mediaId, variant, "avif"),
  ]);
}

export function vehicleDocumentObjectKey(
  vehicleId: string,
  documentId: string,
  extension: string,
): string {
  return `vehicles/${vehicleId}/documents/${documentId}.${extension}`;
}

export function organizationDocumentObjectKey(
  organizationId: string,
  documentId: string,
  extension: string,
): string {
  return `organizations/${organizationId}/documents/${documentId}.${extension}`;
}

export function chatAttachmentObjectKey(
  conversationId: string,
  messageId: string,
  extension: string,
): string {
  return `conversations/${conversationId}/${messageId}.${extension}`;
}

export function eInvoiceObjectKey(
  organizationId: string,
  eInvoiceId: string,
  extension: "xml" | "pdf",
): string {
  return `organizations/${organizationId}/e-invoices/${eInvoiceId}.${extension}`;
}
