export const MAX_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_DOCUMENT_UPLOAD_BYTES = 20 * 1024 * 1024;
export const GVA_MIN_WIDTH_PX = 800;
export const GVA_MIN_HEIGHT_PX = 600;

export const MEDIA_VARIANTS = {
  thumb: { maxWidth: 400 },
  card: { maxWidth: 800 },
  full: { maxWidth: 1600 },
} as const;

export type MediaVariant = keyof typeof MEDIA_VARIANTS;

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

export const MEDIA_CATEGORY_LABELS: Record<MediaCategoryTag, string> = {
  exterior: "Außen",
  interior: "Innen",
  cab: "Fahrerhaus",
  bath_kitchen: "Bad / Küche",
  rear_garage: "Heckgarage",
  floorplan: "Grundriss",
  defects_details: "Mängel / Details",
};

export const VEHICLE_DOCUMENT_TYPES = [
  "g607",
  "damp_test",
  "coc",
  "weight_ticket",
] as const;

export const ORGANIZATION_DOCUMENT_TYPES = [
  "kybc_hr",
  "kybc_gewerbe",
  "kybc_ubo",
  "kybc_ust",
] as const;

export const MEDIA_WRITE_ROLES = [
  "owner",
  "location_manager",
  "inventory",
] as const;

export function isMediaCategoryTag(value: string): value is MediaCategoryTag {
  return (MEDIA_CATEGORY_TAGS as readonly string[]).includes(value);
}

export function evaluateGvaCompliance(
  widthPx: number,
  heightPx: number,
): {
  gvaCompliant: boolean;
  warning: string | null;
} {
  const gvaCompliant =
    widthPx >= GVA_MIN_WIDTH_PX && heightPx >= GVA_MIN_HEIGHT_PX;
  return {
    gvaCompliant,
    warning: gvaCompliant
      ? null
      : `Auflösung zu gering für Google Vehicle Ads. Mindestens ${GVA_MIN_WIDTH_PX}×${GVA_MIN_HEIGHT_PX} px erforderlich, erkannt: ${widthPx}×${heightPx} px.`,
  };
}
