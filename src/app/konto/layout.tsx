import { Suspense, type ReactNode } from "react";
import { KontoNav } from "@/components/konto/konto-nav";
import { signOut } from "@/app/actions/auth";
import { requireKontoSession } from "@/lib/konto/session";
import { Button } from "@/components/ui/button";

export const instant = false;

export default function KontoLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8">Konto wird geladen.</main>}>
      <KontoShell>{children}</KontoShell>
    </Suspense>
  );
}

async function KontoShell({ children }: { children: ReactNode }) {
  const { email } = await requireKontoSession();
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 outline-none sm:px-6 lg:flex-row">
      <aside className="lg:w-64">
        <p className="mb-3 text-sm font-semibold">Mein Caravamo</p>
        <p className="text-muted-foreground mb-4 text-sm">{email}</p>
        <KontoNav />
        <form action={signOut} className="mt-4">
          <Button type="submit" variant="outline" className="h-11">Abmelden</Button>
        </form>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </main>
  );
}
