import { NextResponse } from "next/server";
import {
  requireAuthenticatedUser,
  requireVehicleMediaAccess,
  AuthError,
} from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import { getMediaUrl } from "@/lib/media-url";

export async function GET(request: Request) {
  try {
    const { supabase, actor } = await requireAuthenticatedUser();
    const vehicleId = new URL(request.url).searchParams.get("vehicleId");
    if (!vehicleId) {
      throw new AuthError("vehicleId fehlt.", 400);
    }

    await requireVehicleMediaAccess(supabase, actor, vehicleId);

    const { data, error } = await supabase
      .from("vehicle_media")
      .select("*")
      .eq("vehicle_id", vehicleId)
      .order("sort_order", { ascending: true });

    if (error) {
      throw new AuthError(error.message, 400);
    }

    const media = (data ?? []).map((item) => {
      let urls: { thumb: string; card: string; full: string } | null = null;
      try {
        if (item.r2_key_thumb && item.r2_key_card && item.r2_key_full) {
          urls = {
            thumb: getMediaUrl(item.r2_key_thumb),
            card: getMediaUrl(item.r2_key_card),
            full: getMediaUrl(item.r2_key_full),
          };
        }
      } catch {
        urls = null;
      }
      return { ...item, urls };
    });

    return NextResponse.json({ media });
  } catch (error) {
    return handleRouteError(error);
  }
}
