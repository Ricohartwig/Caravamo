import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export function cookieHasAuthSession(
  cookieList: Array<{ name: string }>,
): boolean {
  return cookieList.some((cookie) => cookie.name.includes("-auth-token"));
}

export async function requireKontoSession(): Promise<{
  supabase: SupabaseClient<Database>;
  userId: string;
  email: string | null;
}> {
  await connection();
  const cookieStore = await cookies();
  if (!cookieHasAuthSession(cookieStore.getAll())) {
    redirect("/login?next=/konto");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    redirect("/login?next=/konto");
  }

  return {
    supabase,
    userId: data.user.id,
    email: data.user.email ?? null,
  };
}
