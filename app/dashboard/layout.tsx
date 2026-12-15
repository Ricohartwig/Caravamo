import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { accountCounts, accountProfile, currentUser } from "@/lib/account";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-shell py-8 sm:py-10">
      <Suspense fallback={<p className="text-sm text-muted">Konto wird geladen.</p>}>
        <DashboardFrame>{children}</DashboardFrame>
      </Suspense>
    </div>
  );
}

async function DashboardFrame({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [counts, profile] = await Promise.all([accountCounts(user.id), accountProfile(user.id)]);

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Konto</p>
      <p className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink">
        {profile.name ? `Hallo ${profile.name}` : "Willkommen"}
      </p>
      <div className="mt-8 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <DashboardNav counts={counts} admin={profile.admin} />
        <div className="mt-6 min-w-0 lg:mt-0">{children}</div>
      </div>
    </div>
  );
}
