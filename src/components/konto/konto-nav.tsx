import Link from "next/link";
import { featureFlags } from "@/lib/feature-flags";



const BASE = [
  { href: "/konto", label: "Übersicht" },
  { href: "/konto/merkliste", label: "Merkliste" },
  { href: "/konto/suchauftraege", label: "Suchaufträge" },
  { href: "/konto/nachrichten", label: "Nachrichten" },
  { href: "/konto/termine", label: "Termine" },
  { href: "/konto/garage", label: "Meine Garage" },
  { href: "/konto/bewertungen", label: "Bewertungen" },
  { href: "/konto/einstellungen", label: "Einstellungen" },
];

export function KontoNav() {
  const extra = [
    featureFlags.c2c ? { href: "/konto/privatverkauf", label: "Privatverkauf" } : null,
    featureFlags.rental ? { href: "/konto/mieten", label: "Meine Mieten" } : null,
    featureFlags.aiPilot ? null : null,
  ].filter((item): item is { href: string; label: string } => item !== null);

  const tradeIn = featureFlags.tradeIn;

  return (
    <nav aria-label="Kontonavigation" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
      {[...BASE, ...(tradeIn ? [{ href: "/konto/finanzierung", label: "Inzahlungnahme / Finanzierung" }] : []), ...extra].map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="hover:bg-muted inline-flex h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium"
        >
          {item.label}
        </Link>
      ))}
      {!tradeIn ? (
        <p className="text-muted-foreground px-3 text-xs">Inzahlungnahme und Finanzierung erscheinen, sobald das Modul freigeschaltet ist.</p>
      ) : null}
      {!featureFlags.c2c ? (
        <p className="text-muted-foreground px-3 text-xs">Privatverkauf inklusive DAC7-Felder ist noch nicht freigeschaltet.</p>
      ) : null}
      {!featureFlags.rental ? (
        <p className="text-muted-foreground px-3 text-xs">Mieten und Gutscheine sind noch nicht freigeschaltet.</p>
      ) : null}
    </nav>
  );
}
