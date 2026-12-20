import { NextResponse } from "next/server";
import {
  requireAuthenticatedUser,
  requireVehicleMediaAccess,
  AuthError,
} from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import {
  isMediaCategoryTag,
  vehicleMediaDerivativeKeys,
} from "@/lib/media-keys";
import { deletePublicObjects } from "@/lib/r2";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { supabase, actor } = await requireAuthenticatedUser();
    const body = (await request.json()) as {
      categoryTag?: string;
      sortOrder?: number;
      isPrimary?: boolean;
      altText?: string;
    };

    const { data: media, error } = await supabase
      .from("vehicle_media")
      .select("id, vehicle_id")
      .eq("id", id)
      .maybeSingle();

    if (error || !media) {
      throw new AuthError("Medium nicht gefunden.", 404);
    }

    await requireVehicleMediaAccess(supabase, actor, media.vehicle_id);

    if (body.categoryTag && !isMediaCategoryTag(body.categoryTag)) {
      throw new AuthError("Ungültiges Kategorie-Tag.", 400);
    }

    if (body.isPrimary) {
      await supabase
        .from("vehicle_media")
        .update({ is_primary: false })
        .eq("vehicle_id", media.vehicle_id);
    }

    const patch: {
      category_tag?: string;
      sort_order?: number;
      is_primary?: boolean;
      alt_text?: string;
    } = {};
    if (body.categoryTag) {
      patch.category_tag = body.categoryTag;
    }
    if (typeof body.sortOrder === "number") {
      patch.sort_order = body.sortOrder;
    }
    if (typeof body.isPrimary === "boolean") {
      patch.is_primary = body.isPrimary;
    }
    if (typeof body.altText === "string") {
      patch.alt_text = body.altText;
    }

    const { data: updated, error: updateError } = await supabase
      .from("vehicle_media")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (updateError || !updated) {
      throw new AuthError(
        updateError?.message ?? "Medium konnte nicht aktualisiert werden.",
        400,
      );
    }

    return NextResponse.json({ media: updated });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { supabase, actor } = await requireAuthenticatedUser();

    const { data: media, error } = await supabase
      .from("vehicle_media")
      .select("id, vehicle_id, r2_key_thumb, r2_key_card, r2_key_full")
      .eq("id", id)
      .maybeSingle();

    if (error || !media) {
      throw new AuthError("Medium nicht gefunden.", 404);
    }

    await requireVehicleMediaAccess(supabase, actor, media.vehicle_id);

    const keys = [
      media.r2_key_thumb,
      media.r2_key_card,
      media.r2_key_full,
      ...vehicleMediaDerivativeKeys(media.vehicle_id, media.id),
    ].filter((key): key is string => Boolean(key));

    await deletePublicObjects([...new Set(keys)]);

    const { error: deleteError } = await supabase
      .from("vehicle_media")
      .delete()
      .eq("id", id);

    if (deleteError) {
      throw new AuthError(
        "R2-Objekte wurden entfernt, der Datenbankeintrag blieb jedoch bestehen.",
        500,
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
