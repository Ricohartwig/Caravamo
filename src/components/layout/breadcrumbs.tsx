import Link from "next/link";
import { SITE_URL } from "@/lib/env";
import { JsonLd } from "./json-ld";

export function Breadcrumbs({ items, className }: { items: { label: string; href: string }[]; className?: string }) {
  const all = [{ label: "Startseite", href: "/" }, ...items];
  return (
    <nav aria-label="Brotkrumen" className={className}>
      <ol className="flex flex-wrap gap-x-2 text-[0.95rem] text-muted-foreground">
        {all.map((b, i) => (
          <li key={b.href} className="flex gap-x-2">
            {i > 0 && <span aria-hidden>/</span>}
            {i === all.length - 1 ? <span aria-current="page">{b.label}</span> : <Link href={b.href} className="underline-offset-4 hover:underline">{b.label}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: all.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.label, item: SITE_URL + (b.href === "/" ? "" : b.href) })) }} />
    </nav>
  );
}
