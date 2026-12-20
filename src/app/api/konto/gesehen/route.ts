import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cookieHasAuthSession } from "@/lib/konto/session";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (!cookieHasAuthSession(cookieStore.getAll())) {
    return NextResponse.json({ ok: false });
  }
  const body = (await request.json()) as { vehicleId?: string };
  if (!body.vehicleId) return NextResponse.json({ ok: false }, { status: 400 });
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ ok: false });
  await supabase.from("recently_viewed_vehicles").upsert(
    { user_id: data.user.id, vehicle_id: body.vehicleId, viewed_at: new Date().toISOString() },
    { onConflict: "user_id,vehicle_id" },
  );
  return NextResponse.json({ ok: true });
}
