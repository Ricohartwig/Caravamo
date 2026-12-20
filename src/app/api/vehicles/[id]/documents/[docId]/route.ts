import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { createPrivateDownloadUrl } from "@/lib/r2";

type RouteContext = { params: Promise<{ id: string; docId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id, docId } = await context.params;
  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Dokumente sind nicht angebunden." }, { status: 503 });
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();
  if (!vehicle || (vehicle.status !== "active" && vehicle.status !== "sold")) {
    return NextResponse.json({ error: "Fahrzeug nicht gefunden" }, { status: 404 });
  }

  const { data: document } = await supabase
    .from("vehicle_documents")
    .select("id, vehicle_id, r2_private_key, label")
    .eq("id", docId)
    .eq("vehicle_id", id)
    .maybeSingle();
  if (!document) {
    return NextResponse.json({ error: "Dokument nicht gefunden" }, { status: 404 });
  }

  try {
    const url = await createPrivateDownloadUrl({
      key: document.r2_private_key,
      fileName: `${document.label ?? "pruefbericht"}.pdf`,
    });
    return NextResponse.redirect(url);
  } catch {
    return NextResponse.json(
      { error: "Für dieses Dokument ist gerade kein Download möglich." },
      { status: 503 },
    );
  }
}
