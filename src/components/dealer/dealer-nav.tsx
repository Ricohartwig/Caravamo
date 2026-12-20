import Link from "next/link";
import { featureFlags } from "@/lib/feature-flags";

const LINKS = [
  { href: "/haendler-dashboard", label: "Cockpit" },
  { href: "/haendler-dashboard/fahrzeuge", label: "Bestand" },
  { href: "/haendler-dashboard/import", label: "Import" },
  { href: "/haendler-dashboard/leads", label: "Leads" },
  { href: "/haendler-dashboard/termine", label: "Termine" },
  { href: "/haendler-dashboard/marketing", label: "Marketing" },
  { href: "/haendler-dashboard/einstellungen", label: "Einstellungen" },
  { href: "/haendler-dashboard/team", label: "Team" },
  { href: "/haendler-dashboard/abrechnung", label: "Abrechnung" },
];

export function DealerNav() {
  return (
    <nav aria-label="Händlernavigation" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="hover:bg-muted inline-flex h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium">
          {link.label}
        </Link>
      ))}
      {featureFlags.tradeIn ? <Link href="/haendler-dashboard/ankauf" className="hover:bg-muted inline-flex h-11 items-center rounded-lg px-3 text-sm">Ankauf-Markt</Link> : null}
      {featureFlags.rental ? <Link href="/haendler-dashboard/vermietung" className="hover:bg-muted inline-flex h-11 items-center rounded-lg px-3 text-sm">Vermietung</Link> : null}
    </nav>
  );
}
