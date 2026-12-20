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

  const [{ data }, { data: profile }] = await Promise.all([
    supabase
      .from("user_garages")
      .select(
        "name, tow_capacity_braked_kg, tow_capacity_unbraked_kg, nose_weight_kg, max_weight_kg, curb_weight_kg, gross_train_weight_kg",
      )
      .eq("user_id", userData.user.id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("license_classes, household_adults, household_kids, has_pet, target_luggage_kg")
      .eq("id", userData.user.id)
      .maybeSingle(),
  ]);

  return NextResponse.json({ garage: data ?? null, profile: profile ?? null });
}
