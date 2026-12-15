import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { firstSearchParam, safeNextPath } from "@/lib/auth-redirect";

export const metadata: Metadata = {
  title: "Login",
  description: "Mit E-Mail oder Google bei Caravamo anmelden.",
};

const notices: Record<string, string> = {
  config: "Supabase ist noch nicht verbunden. Die Schlüssel fehlen in der Umgebung.",
  google: "Die Google-Anmeldung ist im Supabase-Projekt noch nicht aktiviert.",
  auth: "Die Anmeldung konnte nicht abgeschlossen werden.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<p className="px-4 py-12 text-sm text-muted">Anmeldung wird geladen.</p>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(firstSearchParam(params.next));
  const error = firstSearchParam(params.error);

  return (
    <div className="page-shell max-w-lg py-12 sm:py-16">
      <div className="rounded-[1.5rem] border border-line bg-card p-6 shadow-[0_12px_40px_rgba(15,26,22,0.06)] sm:p-8">
      <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Konto</p>
      <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight">Login</h1>
      <p className="mt-4 leading-7 text-muted">
        Melde dich mit Google oder mit E-Mail und Passwort an. Nur angemeldete
        Nutzer können ein Fahrzeug inserieren.
      </p>
      <AuthForm mode="login" nextPath={nextPath} notice={notices[error] ?? null} />
      </div>
    </div>
  );
}
