import type { Metadata } from "next";
import { signOut } from "@/actions/auth";
import { AccountNav } from "@/components/account/nav";
import { getMyInquiries, requireAccount } from "@/lib/data/account";
import { isDemo } from "@/lib/env";

export const metadata: Metadata = { title: { default: "Mein Konto", template: "%s | Caravamo" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const account = await requireAccount();
  const open = (await getMyInquiries()).filter((i) => i.status === "new").length;
  const links = [
    { href: "/konto", label: "Inserate" }, { href: "/konto/anfragen", label: "Anfragen", count: open },
    ...(account.dealer ? [{ href: "/konto/haendlerprofil", label: "Händlerprofil" }, { href: "/konto/abo", label: "Paket und Rechnungen" }] : []),
    { href: "/konto/einstellungen", label: "Einstellungen" },
  ];
  return (
    <div className="container-page grid gap-x-10 gap-y-6 py-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-10">
      <aside className="min-w-0">
        <p className="mb-3 truncate font-display text-xl font-semibold">{account.dealer?.name ?? account.name}</p>
        <AccountNav links={links} />
        {!isDemo && <form action={signOut} className="mt-4 hidden lg:block"><button type="submit" className="px-3 text-muted-foreground underline underline-offset-4 hover:text-foreground">Abmelden</button></form>}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
