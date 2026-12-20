import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { serializeJsonLd } from "@/lib/vdp/json-ld";
import { runVehicleSearch } from "@/lib/search/query-builder";
import { parseSearchParams } from "@/lib/search/schema";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { formatEuroFromCents } from "@/lib/format";

type PageProps = { params: Promise<{ category: string; slug: string }> };

const CATEGORIES = new Set(["wohnmobil", "wohnwagen"]);

type LandingFilters = {
  categoryPath?: string;
  category?: string;
  body?: string;
  city?: string;
  maxGvw?: number;
  features?: string[];
  faq?: Array<{ q: string; a: string }>;
};

async function loadLanding(category: string, slug: string) {
  await connection();
  if (!CATEGORIES.has(category)) return null;
  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("seo_landing_pages")
    .select("slug, title, body, filters, status")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;
  const filters = (data.filters ?? {}) as LandingFilters;
  if (filters.categoryPath && filters.categoryPath !== category) return null;
  return { page: data, filters };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const landing = await loadLanding(category, slug);
  if (!landing) return { title: "Seite nicht gefunden" };
  return {
    title: landing.page.title,
    description: landing.page.body ?? landing.page.title,
    alternates: { canonical: `/${category}/${slug}` },
  };
}

export default function LandingPage({ params }: PageProps) {
  return (
    <Suspense fallback={<main id="main-content">Seite wird geladen.</main>}>
      <LandingContent params={params} />
    </Suspense>
  );
}

async function LandingContent({ params }: PageProps) {
  const { category, slug } = await params;
  const landing = await loadLanding(category, slug);
  if (!landing) notFound();

  const search = parseSearchParams({
    category: landing.filters.category,
    body: landing.filters.body,
    city: landing.filters.city,
    maxGvw: landing.filters.maxGvw != null ? String(landing.filters.maxGvw) : undefined,
    features: landing.filters.features?.join(","),
  });
  const result = await runVehicleSearch(search);
  const faq = landing.filters.faq ?? [];

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 outline-none">
      {faq.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faq.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            }),
          }}
        />
      ) : null}
      <h1 className="text-3xl font-semibold">{landing.page.title}</h1>
      <p className="mt-3">{landing.page.body}</p>
      <ul className="mt-6 space-y-3">
        {result.items.slice(0, 8).map((item) => (
          <li key={item.id}>
            <Link href={`/fahrzeug/${item.slug}`} className="text-primary underline">
              {item.title}
            </Link>
            <span className="tabular-nums"> · {formatEuroFromCents(item.priceCents)}</span>
          </li>
        ))}
      </ul>
      {faq.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Fragen</h2>
          <dl className="mt-3 space-y-3">
            {faq.map((item) => (
              <div key={item.q}>
                <dt className="font-medium">{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </main>
  );
}
