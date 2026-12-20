import { Suspense } from "react";
import { SimplePage } from "@/components/layout/simple-page";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export default function NewsletterConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <SimplePage title="Newsletter bestätigen">
          <p>Bestätigung wird geprüft.</p>
        </SimplePage>
      }
    >
      <NewsletterConfirmContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewsletterConfirmContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const supabase = createServiceSupabaseClient();
  let message = "Der Bestätigungslink ist unvollständig.";

  if (token && supabase) {
    const { data } = await supabase
      .from("newsletter_subscriptions")
      .update({
        status: "confirmed",
        confirmed_at: new Date().toISOString(),
      })
      .eq("confirm_token", token)
      .select("email")
      .maybeSingle();
    message = data
      ? "Die Newsletter-Anmeldung ist bestätigt."
      : "Der Bestätigungslink ist ungültig oder bereits verwendet.";
  }

  return (
    <SimplePage title="Newsletter bestätigen">
      <p>{message}</p>
    </SimplePage>
  );
}
