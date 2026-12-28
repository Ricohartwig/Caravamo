import { Heart } from "lucide-react";
import Link from "next/link";
import { FavoritesCount } from "@/components/market/favorites";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { isDemo } from "@/lib/env";
import { CATEGORIES } from "@/lib/vehicle";
import { TOPICS } from "@/content/topics";
import { AccountLink } from "./account-link";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

const NAV = [
  { href: "/suche", label: "Fahrzeuge" },
  { href: "/haendler", label: "Händler" },
  { href: "/preise", label: "Verkaufen" },
  { href: "/ratgeber", label: "Ratgeber" },
];

export function DemoBar() {
  if (!isDemo) return null;
  return (
    <aside aria-label="Hinweis zum Demo-Modus" className="bg-warning-soft px-4 py-1.5 text-center text-[0.95rem]">
      <strong className="font-semibold">Demo-Modus:</strong> Fahrzeuge, Marken und Händler sind erfunden. Eingaben werden nicht gespeichert.
    </aside>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container-page flex h-16 items-center gap-2 lg:gap-8">
        <Logo className="mr-auto lg:mr-0" />
        <nav aria-label="Hauptnavigation" className="hidden flex-1 gap-1 lg:flex">
          {NAV.map((l) => <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 font-medium hover:bg-muted">{l.label}</Link>)}
        </nav>
        <Link href="/merkliste" aria-label="Merkliste" className="relative grid size-11 place-items-center rounded-md hover:bg-muted">
          <Heart aria-hidden className="size-6" /><FavoritesCount />
        </Link>
        <AccountLink className="hidden h-11 items-center gap-2 rounded-md px-3 font-medium hover:bg-muted lg:flex" />
        <Button asChild variant="accent" className="hidden sm:inline-flex"><Link href="/konto/inserate/neu">Fahrzeug inserieren</Link></Button>
        <MobileMenu links={NAV} />
      </div>
    </header>
  );
}

export function Footer() {
  const groups = [
    { title: "Fahrzeuge", links: [{ href: "/wohnmobile", label: "Alle Wohnmobile" }, ...TOPICS.filter((t) => t.group === "typ").map((t) => ({ href: t.path, label: CATEGORIES[t.category!].plural })), { href: "/marken", label: "Marken" }] },
    { title: "Beliebte Suchen", links: TOPICS.filter((t) => t.group !== "typ").map((t) => ({ href: t.path, label: t.label })) },
    { title: "Verkaufen", links: [{ href: "/konto/inserate/neu", label: "Fahrzeug inserieren" }, { href: "/preise", label: "Preise" }, { href: "/registrieren?typ=haendler", label: "Händler werden" }, { href: "/haendler", label: "Alle Händler" }, { href: "/ratgeber/wohnmobil-verkaufen", label: "Tipps zum Verkauf" }] },
    { title: "Rechtliches", links: [{ href: "/impressum", label: "Impressum" }, { href: "/datenschutz", label: "Datenschutz" }, { href: "/agb", label: "AGB" }, { href: "/ranking", label: "So sortieren wir" }] },
  ];
  return (
    <footer className="mt-auto bg-primary-dark text-white [--logo-cut:var(--color-primary-dark)]">
      <div className="container-page grid gap-10 py-12 grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-3 lg:col-span-1">
          <Logo className="text-white" />
          <p className="mt-4 max-w-xs text-white/80">{site.claim}.</p>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="text-lg">{g.title}</h2>
            <ul className="mt-3 grid gap-2">
              {g.links.map((l) => <li key={l.href}><Link href={l.href} className="text-white/80 hover:text-white hover:underline hover:underline-offset-4">{l.label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <p className="container-page border-t border-white/15 py-5 text-[0.95rem] text-white/70">PLZ-Daten: GeoNames, CC BY 4.0</p>
    </footer>
  );
}
