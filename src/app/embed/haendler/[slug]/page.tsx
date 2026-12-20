import { Suspense } from "react";
import Link from "next/link";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { formatEuroFromCents } from "@/lib/format";

export const instant = false;

export default function DealerEmbedPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<main id="main-content" className="p-4">Bestand wird geladen.</main>}>
      <EmbedContent params={params} />
    </Suspense>
  );
}

async function EmbedContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = createPublicSupabaseClient();
  const dealer = supabase
    ? (await supabase.from("organizations_public").select("id, name").eq("slug", slug).maybeSingle()).data
    : null;
  const vehicles = supabase && dealer?.id
    ? (await supabase.from("vehicles_public").select("slug, title, price_cents, status").eq("organization_id", dealer.id).eq("status", "active").limit(12)).data ?? []
    : [];

  return (
    <main id="main-content" className="p-4">
      <h1 className="text-xl font-semibold">{dealer?.name ?? "Händler"}</h1>
      <ul className="mt-3 space-y-2">
        {vehicles.map((vehicle) => (
          <li key={vehicle.slug}>
            <Link className="underline" href={`/fahrzeug/${vehicle.slug}`}>{vehicle.title}</Link>
            <span className="tabular-nums"> · {formatEuroFromCents(vehicle.price_cents)}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
