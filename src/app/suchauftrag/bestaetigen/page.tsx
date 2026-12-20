import { Suspense } from "react";
import { SimplePage } from "@/components/layout/simple-page";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export default function SearchConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense fallback={<SimplePage title="Suchauftrag bestätigen"><p>Bestätigung wird geprüft.</p></SimplePage>}>
      <SearchConfirmContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchConfirmContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const supabase = createServiceSupabaseClient();
  let message = "Der Bestätigungslink ist unvollständig.";
  if (token && supabase) {
    const { data } = await supabase
      .from("saved_searches")
      .update({ confirmed_at: new Date().toISOString(), confirm_token: null })
      .eq("confirm_token", token)
      .select("id")
      .maybeSingle();
    message = data
      ? "Der Suchauftrag ist bestätigt und kann Treffer melden."
      : "Der Bestätigungslink ist ungültig oder bereits verwendet.";
  }
  return (
    <SimplePage title="Suchauftrag bestätigen">
      <p>{message}</p>
    </SimplePage>
  );
}
