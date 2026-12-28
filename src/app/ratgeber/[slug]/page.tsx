import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/layout/json-ld";
import { site } from "@/config/site";
import { guideBySlug, GUIDES } from "@/content/guides";
import { SITE_URL } from "@/lib/env";
import { day } from "@/lib/format";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  return g ? { title: { absolute: g.metaTitle }, description: g.description, alternates: { canonical: `/ratgeber/${g.slug}` }, openGraph: { type: "article", title: g.metaTitle, description: g.description, modifiedTime: g.updated } } : {};
}
export default async function Page({ params }: Props) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const org = { "@type": "Organization", name: site.name, url: SITE_URL };
  return (
    <div className="container-page grid gap-x-14 gap-y-12 py-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:py-9">
      <article className="min-w-0">
        <Breadcrumbs items={[{ label: "Ratgeber", href: "/ratgeber" }, { label: g.title, href: `/ratgeber/${g.slug}` }]} />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, datePublished: g.updated, dateModified: g.updated, inLanguage: "de", author: org, publisher: org, mainEntityOfPage: `${SITE_URL}/ratgeber/${g.slug}` }} />
        <h1 className="mt-5 max-w-3xl text-[clamp(2.1rem,4.6vw,3.1rem)]">{g.title}</h1>
        <p className="mt-2 text-[0.95rem] text-muted-foreground">Stand: <time dateTime={g.updated}>{day(g.updated)}</time></p>
        <div className="prose-legal prose-guide mt-5 text-lg"><g.Body />
          {g.sources && <section className="mt-10 border-t pt-5 text-base"><h2 className="text-xl!">Quellen</h2><ul>{g.sources.map((s) => <li key={s.url}><a href={s.url} rel="noreferrer" target="_blank">{s.label}</a></li>)}</ul><p className="text-muted-foreground">Keine Rechtsberatung. Regeln ändern sich, prüf vor dem Kauf den aktuellen Stand.</p></section>}
        </div>
      </article>
      <aside className="lg:mt-12"><h2 className="text-2xl">Weiterlesen</h2><ul className="mt-3 divide-y border-y">{GUIDES.filter((x) => x.slug !== g.slug).map((x) => <li key={x.slug}><Link href={`/ratgeber/${x.slug}`} className="block py-3 font-medium underline-offset-4 hover:underline">{x.title}</Link></li>)}</ul></aside>
    </div>
  );
}
