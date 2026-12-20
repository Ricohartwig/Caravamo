import { createPublicSupabaseClient } from "@/lib/supabase/public";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { vehicleId?: string; eventType?: string } | null;
  if (!body?.vehicleId || (body.eventType !== "impression" && body.eventType !== "vdp_view")) {
    return Response.json({ ok: false }, { status: 400 });
  }
  const supabase = createPublicSupabaseClient();
  if (!supabase) return Response.json({ ok: false }, { status: 503 });
  await supabase.rpc("record_listing_event", {
    p_vehicle_id: body.vehicleId,
    p_event_type: body.eventType,
  });
  return Response.json({ ok: true });
}
