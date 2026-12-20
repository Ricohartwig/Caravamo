import { Suspense } from "react";
import { SimplePage } from "@/components/layout/simple-page";
import { LoginForm } from "@/components/auth/auth-forms";
import { safeNextPath } from "@/lib/konto/labels";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <SimplePage title="Anmelden">
      <p className="mb-4 text-sm">
        Die Anmeldung setzt erst hier eine Sitzung. Anonymes Suchen bleibt ohne Auth-Session.
      </p>
      <Suspense fallback={<p>Formular wird geladen.</p>}>
        <LoginFormLoader searchParams={searchParams} />
      </Suspense>
    </SimplePage>
  );
}

async function LoginFormLoader({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <LoginForm nextPath={safeNextPath(params.next ?? "/konto")} />;
}
