import { Suspense, type ReactNode } from "react";
import { DealerNav } from "@/components/dealer/dealer-nav";
import { createDealerOrganization } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { cookies } from "next/headers";
import { endImpersonation } from "@/app/actions/admin";
import { requireDealerSession } from "@/lib/dealer/session";
import { orgRoleLabel } from "@/lib/konto/labels";

export const instant = false;

export default function DealerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8">Händlerbereich wird geladen.</main>}>
      <DealerShell>{children}</DealerShell>
    </Suspense>
  );
}

async function DealerShell({ children }: { children: ReactNode }) {
  const session = await requireDealerSession();
  if (!session.membership || !session.organization) {
    return (
      <main id="main-content" className="mx-auto w-full max-w-xl flex-1 px-4 py-10">
        <h1 className="text-3xl font-semibold">Händler-Onboarding</h1>
        <p className="mt-2 text-sm">Lege die Organisation an. Der KYBC-Status startet mit pending.</p>
        <form action={createDealerOrganization} className="mt-4 space-y-3">
          <label className="block text-sm">Firmenname<input name="name" required className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <label className="block text-sm">Slug<input name="slug" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
          <Button type="submit" variant="cta" className="h-11">Organisation anlegen</Button>
        </form>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 outline-none sm:px-6 lg:flex-row">
      <aside className="lg:w-60">
        {(await cookies()).get("caravamo_impersonation") ? (
          <form action={endImpersonation} className="mb-3 rounded-lg border border-border p-2 text-sm">
            <p>Impersonation aktiv, höchstens 30 Minuten.</p>
            <Button type="submit" variant="outline" className="mt-2 h-11">Impersonation beenden</Button>
          </form>
        ) : null}
        <p className="font-semibold">{session.organization.name}</p>
        <p className="text-muted-foreground mb-3 text-sm">Rolle {orgRoleLabel(session.membership.role)} · KYBC {session.organization.kybc_status === "verified" ? "geprüft" : session.organization.kybc_status === "pending" ? "ausstehend" : session.organization.kybc_status}</p>
        <DealerNav />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </main>
  );
}
