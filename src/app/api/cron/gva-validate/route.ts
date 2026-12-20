import { loadCanonicalListings } from "@/lib/listing/canonical";
import { diagnoseListing } from "@/lib/listing/validate";
import { getServerEnv } from "@/lib/env";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const secret = getServerEnv().CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) return Response.json({ error: "Service-Client fehlt." }, { status: 503 });

  const listings = await loadCanonicalListings();
  const ids = listings.map((item) => item.id);
  const [{ data: vehicles }, { data: media }, { data: history }] = await Promise.all([
    ids.length
      ? supabase.from("vehicles").select("id, organization_id").in("id", ids)
      : Promise.resolve({ data: [] }),
    ids.length
      ? supabase
          .from("vehicle_media")
          .select("vehicle_id, width_px, height_px, gva_compliant")
          .in("vehicle_id", ids)
      : Promise.resolve({ data: [] }),
    ids.length
      ? supabase
          .from("price_history")
          .select("vehicle_id, price_cents, recorded_at")
          .in("vehicle_id", ids)
          .order("recorded_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  const orgByVehicle = new Map((vehicles ?? []).map((row) => [row.id, row.organization_id]));
  const latestHistory = new Map<string, number>();
  for (const row of history ?? []) {
    if (!latestHistory.has(row.vehicle_id)) latestHistory.set(row.vehicle_id, row.price_cents);
  }

  const checkedAt = new Date().toISOString();
  const reports = listings.map((listing) => {
    const photos = (media ?? []).filter((item) => item.vehicle_id === listing.id);
    const issues = diagnoseListing({
      listing,
      media: photos.map((item) => ({
        widthPx: item.width_px,
        heightPx: item.height_px,
        gvaCompliant: item.gva_compliant,
      })),
      historyPriceCents: latestHistory.get(listing.id) ?? null,
    });
    return {
      organization_id: orgByVehicle.get(listing.id) ?? null,
      vehicle_id: listing.id,
      vehicle_slug: listing.slug,
      issues,
      checked_at: checkedAt,
    };
  });

  if (reports.length > 0) {
    const { error } = await supabase.from("gva_validation_reports").insert(reports);
    if (error) return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({
    ok: true,
    checked: reports.length,
    withIssues: reports.filter((report) => report.issues.length > 0).length,
  });
}
