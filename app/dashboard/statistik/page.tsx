import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/account";
import { loadOwnerListingStats, parseStatsPeriod, type StatsPeriod } from "@/lib/listing-stats";

export const metadata: Metadata = {
  title: "Statistik",
  description: "Aufrufe, Merken und Anfragen zu deinen Inseraten.",
};

const periods: { id: StatsPeriod; label: string }[] = [
  { id: "gesamt", label: "Gesamt" },
  { id: "7", label: "7 Tage" },
  { id: "30", label: "30 Tage" },
];

export default function StatistikPage({
  searchParams,
}: {
  searchParams: Promise<{ zeitraum?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Statistik wird geladen.</p>}>
      <OwnerStats searchParams={searchParams} />
    </Suspense>
  );
}

async function OwnerStats({
  searchParams,
}: {
  searchParams: Promise<{ zeitraum?: string | string[] }>;
}) {
  const user = await currentUser();
  if (!user) {
    redirect("/login?next=/dashboard/statistik");
  }

  const params = await searchParams;
  const period = parseStatsPeriod(params.zeitraum);
  const stats = await loadOwnerListingStats(user.id, period);
  const periodLabel = periods.find((entry) => entry.id === period)?.label ?? "Gesamt";

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Statistik</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Markt-Feedback zu deinen Inseraten: Exposé-Aufrufe, Merken und Kontaktanfragen. Nur du siehst diese Zahlen.
      </p>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {periods.map((entry) => {
          const href = entry.id === "gesamt" ? "/dashboard/statistik" : `/dashboard/statistik?zeitraum=${entry.id}`;
          const active = period === entry.id;
          return (
            <Link
              key={entry.id}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-10 shrink-0 items-center rounded-full px-3 text-sm font-semibold ${
                active ? "bg-pine text-foam" : "bg-card hover:bg-sand"
              }`}
            >
              {entry.label}
            </Link>
          );
        })}
      </div>

      {stats.listings.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-card px-6 py-12 text-center">
          <p className="text-lg font-semibold">Noch keine Inserate</p>
          <p className="mt-2 text-sm text-muted">Sobald ein Fahrzeug online ist, erscheinen hier Aufrufe, Merken und Anfragen.</p>
          <Link
            href="/inserieren"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-copper-dark px-4 text-sm font-semibold text-foam"
          >
            Fahrzeug inserieren
          </Link>
        </div>
      ) : (
        <>
          <section className="mt-6">
            <h2 className="text-lg font-semibold">Summe · {periodLabel}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              <StatTile label="Exposé-Aufrufe" value={stats.totals.views} note={period !== "gesamt" ? "immer Gesamtstand" : null} />
              <StatTile label="Gemerkt" value={stats.totals.saves} />
              <StatTile label="Kontaktanfragen" value={stats.totals.inquiries} />
            </dl>
            {period !== "gesamt" ? (
              <p className="mt-3 text-sm text-muted">
                Merken und Anfragen zählen ab dem gewählten Zeitraum. Aufrufe liegen nur als Gesamtzähler vor — ohne Tagesverlauf.
              </p>
            ) : null}
          </section>

          <section className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-lg font-semibold">Je Inserat</h2>
              <Link href="/dashboard/inserate" className="text-sm font-semibold text-pine hover:underline">
                Zu den Inseraten
              </Link>
            </div>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-card">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-line bg-sand/60 text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Inserat
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium tabular-nums">
                      Aufrufe
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium tabular-nums">
                      Gemerkt
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium tabular-nums">
                      Anfragen
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.listings.map((listing) => (
                    <tr key={listing.id} className="border-b border-line last:border-b-0">
                      <th scope="row" className="px-4 py-3 font-semibold text-ink">
                        <Link href={`/vorschau/${listing.id}`} className="hover:underline">
                          {listing.title}
                        </Link>
                      </th>
                      <td className="px-4 py-3 tabular-nums">{formatCount(listing.viewCount)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatCount(listing.saveCount)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatCount(listing.inquiryCount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-8 grid gap-6 lg:grid-cols-3">
            <TopList title="Meiste Aufrufe" rows={stats.topByViews} metric="viewCount" empty="Noch keine Aufrufe." />
            <TopList title="Am häufigsten gemerkt" rows={stats.topBySaves} metric="saveCount" empty="Noch nicht gemerkt." />
            <TopList title="Meiste Anfragen" rows={stats.topByInquiries} metric="inquiryCount" empty="Noch keine Anfragen." />
          </section>
        </>
      )}
    </div>
  );
}

function StatTile({ label, value, note }: { label: string; value: number; note?: string | null }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-4 py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{formatCount(value)}</dd>
      {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
    </div>
  );
}

function TopList({
  title,
  rows,
  metric,
  empty,
}: {
  title: string;
  rows: { id: string; title: string; viewCount: number; saveCount: number; inquiryCount: number }[];
  metric: "viewCount" | "saveCount" | "inquiryCount";
  empty: string;
}) {
  return (
    <div>
      <h3 className="text-base font-semibold">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{empty}</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {rows.map((row, index) => (
            <li key={row.id} className="rounded-2xl border border-line bg-card px-4 py-3 text-sm">
              <p className="font-semibold">
                <span className="text-muted">{index + 1}. </span>
                <Link href={`/vorschau/${row.id}`} className="hover:underline">
                  {row.title}
                </Link>
              </p>
              <p className="mt-1 tabular-nums text-muted">{formatCount(row[metric])}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function formatCount(count: number): string {
  return new Intl.NumberFormat("de-DE").format(count);
}
