import { randomUUID } from "node:crypto";
import { requireAuthenticatedUser } from "@/lib/auth";
import { jsonError, HttpError, assertUuid } from "@/lib/http";
import {
  isMediaCategoryTag,
  MAX_IMAGE_UPLOAD_BYTES,
} from "@/lib/media-constants";
import { requireVehicleMediaWriteAccess } from "@/lib/media-access";
import { mediaObjectKey, processVehicleImage } from "@/lib/media-processor";
import { detectMagicBytes, isAllowedImage } from "@/lib/media-validate";
import { deletePublicObjects, putPublicObject } from "@/lib/r2";

export async function POST(request: Request) {
  try {
    const { supabase } = await requireAuthenticatedUser();
    const form = await request.formData();
    const file = form.get("file");
    const vehicleId = String(form.get("vehicleId") ?? "");
    const categoryTag = String(form.get("categoryTag") ?? "exterior");
    const altText = String(form.get("altText") ?? "").trim();
    const isPrimary = String(form.get("isPrimary") ?? "") === "true";

    if (!(file instanceof File)) {
      throw new HttpError(400, "Datei fehlt.");
    }
    assertUuid(vehicleId, "vehicleId");
    if (!isMediaCategoryTag(categoryTag)) {
      throw new HttpError(400, "categoryTag ist ungültig.");
    }
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      throw new HttpError(413, "Das Bild darf höchstens 15 MB groß sein.");
    }

    await requireVehicleMediaWriteAccess(supabase, vehicleId);

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!isAllowedImage(detectMagicBytes(buffer))) {
      throw new HttpError(
        415,
        "Nur JPEG, PNG, WebP und AVIF sind als Fahrzeugfoto erlaubt.",
      );
    }

    const processed = await processVehicleImage(buffer);
    const mediaId = randomUUID();
    const uploadedKeys: string[] = [];

    try {
      for (const variant of processed.variants) {
        const webpKey = mediaObjectKey({
          vehicleId,
          mediaId,
          variant: variant.variant,
          format: "webp",
        });
        const avifKey = mediaObjectKey({
          vehicleId,
          mediaId,
          variant: variant.variant,
          format: "avif",
        });
        await putPublicObject({
          key: webpKey,
          body: variant.webp,
          contentType: "image/webp",
        });
        uploadedKeys.push(webpKey);
        await putPublicObject({
          key: avifKey,
          body: variant.avif,
          contentType: "image/avif",
        });
        uploadedKeys.push(avifKey);
      }

      const { count } = await supabase
        .from("vehicle_media")
        .select("id", { count: "exact", head: true })
        .eq("vehicle_id", vehicleId);

      const shouldBePrimary = isPrimary || (count ?? 0) === 0;
      if (shouldBePrimary) {
        await supabase
          .from("vehicle_media")
          .update({ is_primary: false })
          .eq("vehicle_id", vehicleId);
      }

      const { data, error } = await supabase
        .from("vehicle_media")
        .insert({
          id: mediaId,
          vehicle_id: vehicleId,
          r2_key_thumb: mediaObjectKey({
            vehicleId,
            mediaId,
            variant: "thumb",
            format: "webp",
          }),
          r2_key_card: mediaObjectKey({
            vehicleId,
            mediaId,
            variant: "card",
            format: "webp",
          }),
          r2_key_full: mediaObjectKey({
            vehicleId,
            mediaId,
            variant: "full",
            format: "webp",
          }),
          width_px: processed.originalWidth,
          height_px: processed.originalHeight,
          category_tag: categoryTag,
          sort_order: count ?? 0,
          gva_compliant: processed.gvaCompliant,
          phash: processed.phash,
          alt_text: altText || file.name,
          is_primary: shouldBePrimary,
        })
        .select("*")
        .single();

      if (error || !data) {
        throw new HttpError(
          500,
          "Mediendatensatz konnte nicht gespeichert werden.",
        );
      }

      return Response.json({
        media: data,
        gvaWarning: processed.gvaWarning,
        suspiciousText: processed.suspiciousText,
      });
    } catch (error) {
      if (uploadedKeys.length > 0) {
        await deletePublicObjects(uploadedKeys).catch(() => undefined);
      }
      throw error;
    }
  } catch (error) {
    return jsonError(error);
  }
}
