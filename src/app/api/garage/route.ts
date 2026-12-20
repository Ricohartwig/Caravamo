import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const cookieStore = await cookies();
  const hasSession = cookieStore
    .getAll()
    .some((cookie) => cookie.name.includes("-auth-token"));
  if (!hasSession) {
    return NextResponse.json({ garage: null });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ garage: null });
  }

  const { data } = await supabase
    .from("user_garages")
    .select(
      "name, tow_capacity_braked_kg, nose_weight_kg, max_weight_kg, curb_weight_kg, gross_train_weight_kg",
    )
    .eq("user_id", userData.user.id)
    .limit(1)
    .maybeSingle();

  return NextResponse.json({ garage: data ?? null });
}
