import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { getMakes } from "@/lib/data/market";
import { plural } from "@/lib/format";
import { slugify } from "@/lib/slug";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Wohnmobil-Marken im Überblick", description: "Alle Marken mit aktuellen Wohnmobilen und Wohnwagen auf Caravamo.", alternates: { canonical: "/marken" } };
export default async function Page() {
  const makes = await getMakes();
  return (
    <div className="container-page py-6 lg:py-9"><Breadcrumbs items={[{ label: "Marken", href: "/marken" }]} /><h1 className="mt-5 text-4xl">Marken</h1><p className="mt-2 text-muted-foreground">Hier stehen alle Marken, von denen gerade Fahrzeuge online sind.</p>
      <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{makes.map((m) => <li key={m.make} className="border-b"><Link href={`/marken/${slugify(m.make)}`} className="flex justify-between gap-3 py-3 hover:underline hover:underline-offset-4"><span className="font-display text-xl font-semibold">{m.make}</span><span className="nums text-muted-foreground">{plural(m.count, "Fahrzeug", "Fahrzeuge")}</span></Link></li>)}</ul></div>
  );
}
