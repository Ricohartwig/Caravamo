import Link from "next/link";

const legalLinks = [
  { href: "/preise", label: "Preise" },
  { href: "/impressum", label: "Impressum" },
  { href: "/datenschutz", label: "Datenschutz" },
  { href: "/agb", label: "AGB" },
] as const;

const exploreLinks = [
  { href: "/suche", label: "Alle Angebote" },
  { href: "/#suchhilfe", label: "Suchhilfe" },
  { href: "/suche?type=Wohnmobil", label: "Wohnmobile" },
  { href: "/suche?type=Wohnwagen", label: "Wohnwagen" },
  { href: "/marken", label: "Marken" },
  { href: "/haendler", label: "Händler finden" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-pine-deep text-foam">
      <div className="page-shell grid gap-10 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight">Caravamo</p>
          <p className="mt-3 max-w-sm text-sm leading-7 text-foam/75">
            Der moderne Marktplatz für Wohnmobile, Wohnwagen, Dachzelte und Kabinen von Privat und Händlern.
          </p>
        </div>
        <nav aria-label="Entdecken">
          <p className="text-xs font-semibold tracking-[0.14em] text-foam/55 uppercase">Entdecken</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {exploreLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-foam/85 underline-offset-4 hover:text-foam hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Rechtliches">
          <p className="text-xs font-semibold tracking-[0.14em] text-foam/55 uppercase">Rechtliches</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-foam/85 underline-offset-4 hover:text-foam hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="page-shell flex flex-col gap-2 py-5 text-xs text-foam/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Caravamo by CarWo Marketplace</p>
          <p>Made for unterwegs</p>
        </div>
      </div>
    </footer>
  );
}
