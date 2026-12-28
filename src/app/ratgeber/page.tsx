import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { GUIDES } from "@/content/guides";

export const metadata: Metadata = { title: "Ratgeber: Wohnmobil kaufen und verkaufen", description: "Führerschein, Zuladung, Grundrisse, Besichtigung und Verkauf: verständliche Antworten rund um Wohnmobil und Wohnwagen.", alternates: { canonical: "/ratgeber" } };
export default function Page() {
  return (
    <div className="container-page py-6 lg:py-9"><Breadcrumbs items={[{ label: "Ratgeber", href: "/ratgeber" }]} /><h1 className="mt-5 text-4xl">Ratgeber</h1>
      <ul className="mt-6 max-w-3xl divide-y border-y">{GUIDES.map((g) => <li key={g.slug}><Link href={`/ratgeber/${g.slug}`} className="group block py-5"><h2 className="text-2xl group-hover:underline group-hover:underline-offset-4">{g.title}</h2><p className="mt-1 text-muted-foreground">{g.description}</p></Link></li>)}</ul></div>
  );
}
