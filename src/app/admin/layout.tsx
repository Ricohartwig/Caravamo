import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8">Adminbereich wird geladen.</main>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  const session = await requireAdminSession();
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 outline-none sm:px-6 lg:flex-row">
      <aside className="lg:w-56">
        <p className="font-semibold">Admin</p>
        <p className="text-muted-foreground mb-3 text-sm">{session.displayName ?? session.email} · {session.role}</p>
        <AdminNav />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </main>
  );
}
