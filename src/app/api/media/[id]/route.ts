import { requireAuthenticatedUser } from "@/lib/auth";
import { assertUuid, HttpError, jsonError } from "@/lib/http";
import { isMediaCategoryTag } from "@/lib/media-constants";
import { requireVehicleMediaWriteAccess } from "@/lib/media-access";
import { deletePublicObjects } from "@/lib/r2";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function siblingKeys(baseKey: string | null): string[] {
  if (!baseKey) {
    return [];
  }
  const withoutExt = baseKey.replace(/\.(webp|avif)$/i, "");
  return [`${withoutExt}.webp`, `${withoutExt}.avif`];
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { supabase } = await requireAuthenticatedUser();
    const { id } = await context.params;
    assertUuid(id, "id");

    const { data: media, error } = await supabase
      .from("vehicle_media")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new HttpError(500, "Medium konnte nicht geladen werden.");
    }
    if (!media) {
      throw new HttpError(404, "Medium nicht gefunden.");
    }

    await requireVehicleMediaWriteAccess(supabase, media.vehicle_id);

    const body = (await request.json()) as {
      categoryTag?: string;
      sortOrder?: number;
      isPrimary?: boolean;
      altText?: string;
    };

    const update: {
      category_tag?: string;
      sort_order?: number;
      is_primary?: boolean;
      alt_text?: string;
    } = {};

    if (body.categoryTag !== undefined) {
      if (!isMediaCategoryTag(body.categoryTag)) {
        throw new HttpError(400, "categoryTag ist ungültig.");
      }
      update.category_tag = body.categoryTag;
    }
    if (body.sortOrder !== undefined) {
      if (!Number.isInteger(body.sortOrder) || body.sortOrder < 0) {
        throw new HttpError(400, "sortOrder ist ungültig.");
      }
      update.sort_order = body.sortOrder;
    }
    if (body.altText !== undefined) {
      update.alt_text = body.altText;
    }
    if (body.isPrimary === true) {
      await supabase
        .from("vehicle_media")
        .update({ is_primary: false })
        .eq("vehicle_id", media.vehicle_id);
      update.is_primary = true;
    }

    const { data, error: updateError } = await supabase
      .from("vehicle_media")
      .update(update)
      .eq("id", id)
      .select("*")
      .single();

    if (updateError || !data) {
      throw new HttpError(500, "Medium konnte nicht aktualisiert werden.");
    }

    return Response.json({ media: data });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { supabase } = await requireAuthenticatedUser();
    const { id } = await context.params;
    assertUuid(id, "id");

    const { data: media, error } = await supabase
      .from("vehicle_media")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new HttpError(500, "Medium konnte nicht geladen werden.");
    }
    if (!media) {
      throw new HttpError(404, "Medium nicht gefunden.");
    }

    await requireVehicleMediaWriteAccess(supabase, media.vehicle_id);

    const keys = [
      ...siblingKeys(media.r2_key_thumb),
      ...siblingKeys(media.r2_key_card),
      ...siblingKeys(media.r2_key_full),
    ];

    await deletePublicObjects(keys);

    const { error: deleteError } = await supabase
      .from("vehicle_media")
      .delete()
      .eq("id", id);

    if (deleteError) {
      throw new HttpError(500, "Mediendatensatz konnte nicht gelöscht werden.");
    }

    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
