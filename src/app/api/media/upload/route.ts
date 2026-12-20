import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  requireAuthenticatedUser,
  requireVehicleMediaAccess,
  AuthError,
} from "@/lib/auth";
import { handleRouteError, readUploadFile } from "@/lib/http";
import { detectMimeFromBytes, isAllowedImageMime } from "@/lib/magic-bytes";
import { isMediaCategoryTag, vehicleMediaObjectKey } from "@/lib/media-keys";
import {
  detectSuspiciousImageText,
  MAX_IMAGE_BYTES,
  processVehicleImage,
} from "@/lib/media-processor";
import { getMediaUrl } from "@/lib/media-url";
import { deletePublicObjects, putPublicObject } from "@/lib/r2";

export async function POST(request: Request) {
  const uploadedKeys: string[] = [];

  try {
    const { supabase, actor } = await requireAuthenticatedUser();
    const formData = await request.formData();
    const vehicleId = String(formData.get("vehicleId") ?? "");
    const categoryTag = String(formData.get("categoryTag") ?? "");
    const altText = String(formData.get("altText") ?? "").trim();
    const isPrimary = String(formData.get("isPrimary") ?? "") === "true";

    if (!vehicleId) {
      throw new AuthError("vehicleId fehlt.", 400);
    }
    if (!isMediaCategoryTag(categoryTag)) {
      throw new AuthError("Ungültiges Kategorie-Tag.", 400);
    }

    await requireVehicleMediaAccess(supabase, actor, vehicleId);

    const { bytes, buffer } = await readUploadFile(formData);
    if (buffer.byteLength > MAX_IMAGE_BYTES) {
      throw new AuthError("Bild überschreitet 15 MB.", 413);
    }

    const mime = detectMimeFromBytes(bytes);
    if (!isAllowedImageMime(mime)) {
      throw new AuthError(
        "Nur JPEG, PNG, WebP oder AVIF sind erlaubt. PDFs gehören in den Dokumenten-Tresor.",
        415,
      );
    }

    const processed = await processVehicleImage(buffer);
    const suspicious = await detectSuspiciousImageText();
    const mediaId = randomUUID();

    const { count } = await supabase
      .from("vehicle_media")
      .select("id", { count: "exact", head: true })
      .eq("vehicle_id", vehicleId);

    const keys = {
      thumb: vehicleMediaObjectKey(vehicleId, mediaId, "thumb"),
      card: vehicleMediaObjectKey(vehicleId, mediaId, "card"),
      full: vehicleMediaObjectKey(vehicleId, mediaId, "full"),
    };

    for (const variant of processed.variants) {
      const webpKey = vehicleMediaObjectKey(
        vehicleId,
        mediaId,
        variant.variant,
      );
      const avifKey = vehicleMediaObjectKey(
        vehicleId,
        mediaId,
        variant.variant,
        "avif",
      );
      await putPublicObject(webpKey, variant.webp, "image/webp");
      uploadedKeys.push(webpKey);
      await putPublicObject(avifKey, variant.avif, "image/avif");
      uploadedKeys.push(avifKey);
    }

    if (isPrimary) {
      await supabase
        .from("vehicle_media")
        .update({ is_primary: false })
        .eq("vehicle_id", vehicleId);
    }

    const { data: inserted, error } = await supabase
      .from("vehicle_media")
      .insert({
        id: mediaId,
        vehicle_id: vehicleId,
        r2_key_thumb: keys.thumb,
        r2_key_card: keys.card,
        r2_key_full: keys.full,
        width_px: processed.width,
        height_px: processed.height,
        category_tag: categoryTag,
        sort_order: count ?? 0,
        gva_compliant: processed.gvaCompliant,
        phash: processed.phash,
        alt_text: altText || null,
        is_primary: isPrimary || (count ?? 0) === 0,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      await deletePublicObjects(uploadedKeys);
      throw new AuthError(
        error?.message ?? "Medieneintrag konnte nicht gespeichert werden.",
        400,
      );
    }

    const { data: duplicate } = await supabase.rpc("phash_used_elsewhere", {
      p_hash: processed.phash,
      p_media_id: mediaId,
    });

    let urls: Record<string, string> | null = null;
    try {
      urls = {
        thumb: getMediaUrl(keys.thumb),
        card: getMediaUrl(keys.card),
        full: getMediaUrl(keys.full),
      };
    } catch {
      urls = null;
    }

    return NextResponse.json({
      media: inserted,
      gvaWarning: processed.gvaWarning,
      duplicateImage: Boolean(duplicate),
      suspicious,
      urls,
    });
  } catch (error) {
    if (uploadedKeys.length > 0) {
      try {
        await deletePublicObjects(uploadedKeys);
      } catch {
        // Aufräumen bleibt Best-Effort, der ursprüngliche Fehler geht zurück.
      }
    }
    return handleRouteError(error);
  }
}
