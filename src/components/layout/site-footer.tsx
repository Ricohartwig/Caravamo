import Link from "next/link";
import { PaymentIcons } from "@/components/layout/payment-icons";

const columns = [
  {
    title: "Fahrzeuge",
    links: [
      { href: "/suche?category=motorhome", label: "Wohnmobile" },
      { href: "/suche?category=caravan", label: "Wohnwagen" },
      { href: "/haendler", label: "Händlerverzeichnis" },
      { href: "/standorte", label: "Standorte" },
    ],
  },
  {
    title: "Service",
    links: [
      { href: "/finanzierung", label: "Finanzierung & Tools" },
      { href: "/ratgeber", label: "Ratgeber" },
      { href: "/haendler-werden", label: "Für Händler" },
      { href: "/status", label: "System-Status" },
    ],
  },
  {
    title: "Rechtliches",
    links: [
      { href: "/impressum", label: "Impressum" },
      { href: "/agb", label: "AGB" },
      { href: "/datenschutz", label: "Datenschutz" },
      { href: "/barrierefreiheit", label: "Barrierefreiheit" },
      { href: "/widerruf", label: "Widerruf" },
      { href: "/bewertungsechtheit", label: "Bewertungsechtheit" },
      { href: "/melden", label: "Melden" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-border bg-card mt-auto border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="mb-3 text-sm font-semibold">{column.title}</h2>
            <ul className="text-muted-foreground space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="mb-3 text-sm font-semibold">Zahlung</h2>
          <PaymentIcons />
          <p className="text-muted-foreground mt-4 text-sm">
            Caravamo ist ein Marktplatz. Es gibt kein eigenes Treuhandkonto.
          </p>
        </div>
      </div>
    </footer>
  );
}
