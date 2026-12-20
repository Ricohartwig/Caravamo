import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { mediaObjectKey, processVehicleImage } from "@/lib/media-processor";
import { deletePublicObjects, putPublicObject } from "@/lib/r2";
import type { Database } from "@/types/database";
import type { ZipEntry } from "@/lib/dms/zip";

export async function syncVehicleImages(input: {
  supabase: SupabaseClient<Database>;
  vehicleId: string;
  imageNames: string[];
  zipEntries: ZipEntry[];
}): Promise<{ uploaded: number; removed: number; skipped: string[] }> {
  const wanted = new Set(input.imageNames.map((name) => name.split("/").pop() ?? name));
  const { data: existing } = await input.supabase
    .from("vehicle_media")
    .select("id, alt_text, r2_key_thumb, r2_key_card, r2_key_full")
    .eq("vehicle_id", input.vehicleId);

  let removed = 0;
  for (const media of existing ?? []) {
    const name = media.alt_text ?? "";
    if (wanted.size > 0 && name && !wanted.has(name)) {
      const keys = [media.r2_key_thumb, media.r2_key_card, media.r2_key_full].filter((key): key is string => Boolean(key));
      await deletePublicObjects(keys).catch(() => undefined);
      await input.supabase.from("vehicle_media").delete().eq("id", media.id);
      removed += 1;
    }
  }

  const present = new Set((existing ?? []).map((media) => media.alt_text).filter(Boolean));
  let uploaded = 0;
  const skipped: string[] = [];
  for (const imageName of wanted) {
    if (present.has(imageName)) continue;
    const entry = input.zipEntries.find((item) => item.name.split("/").pop() === imageName);
    if (!entry) {
      skipped.push(imageName);
      continue;
    }
    try {
      const processed = await processVehicleImage(entry.data);
      const mediaId = randomUUID();
      for (const variant of processed.variants) {
        await putPublicObject({
          key: mediaObjectKey({ vehicleId: input.vehicleId, mediaId, variant: variant.variant, format: "webp" }),
          body: variant.webp,
          contentType: "image/webp",
        });
        await putPublicObject({
          key: mediaObjectKey({ vehicleId: input.vehicleId, mediaId, variant: variant.variant, format: "avif" }),
          body: variant.avif,
          contentType: "image/avif",
        });
      }
      await input.supabase.from("vehicle_media").insert({
        id: mediaId,
        vehicle_id: input.vehicleId,
        r2_key_thumb: mediaObjectKey({ vehicleId: input.vehicleId, mediaId, variant: "thumb", format: "webp" }),
        r2_key_card: mediaObjectKey({ vehicleId: input.vehicleId, mediaId, variant: "card", format: "webp" }),
        r2_key_full: mediaObjectKey({ vehicleId: input.vehicleId, mediaId, variant: "full", format: "webp" }),
        width_px: processed.originalWidth,
        height_px: processed.originalHeight,
        category_tag: "exterior",
        sort_order: uploaded,
        gva_compliant: processed.gvaCompliant,
        phash: processed.phash,
        alt_text: imageName,
        is_primary: uploaded === 0 && (existing ?? []).length === 0,
      });
      uploaded += 1;
    } catch {
      skipped.push(imageName);
    }
  }
  return { uploaded, removed, skipped };
}
