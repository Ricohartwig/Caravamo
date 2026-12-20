import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Werkstatt-Finder",
  description: "G-607-Prüfstellen, Dichtigkeitsprüfer und Ausbauer.",
  alternates: { canonical: "/werkstatt-finder" },
};

const SERVICE_LABEL: Record<string, string> = {
  g607: "G-607-Prüfstelle",
  werkstatt: "Werkstatt",
  dichtigkeit: "Dichtigkeitsprüfung",
  ausbau: "Ausbau",
};

export default function WerkstattFinderPage() {
  return (
    <Suspense fallback={<main id="main-content">Werkstätten werden geladen.</main>}>
      <WerkstattContent />
    </Suspense>
  );
}

async function WerkstattContent() {
  await connection();
  const supabase = createPublicSupabaseClient();
  const { data } = supabase
    ? await supabase.from("locations").select("id, name, city, postal_code, services, phone").order("city")
    : { data: [] };

  const places = (data ?? []).filter((location) =>
    (location.services ?? []).some((service) =>
      ["g607", "werkstatt", "dichtigkeit", "ausbau"].includes(service),
    ),
  );

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
      <h1 className="text-3xl font-semibold">Werkstatt-Finder</h1>
      <p className="mt-3">
        Grundgerüst für G-607-Prüfstellen, Dichtigkeitsprüfer und Ausbauer. Die Liste kommt aus den
        hinterlegten Standort-Services.
      </p>
      <ul className="mt-6 space-y-3">
        {places.map((place) => (
          <li key={place.id} className="border-border rounded-lg border px-4 py-3">
            <p className="font-medium">{place.name}</p>
            <p className="text-sm">
              {place.postal_code} {place.city}
            </p>
            <p className="text-sm">
              {(place.services ?? [])
                .map((service) => SERVICE_LABEL[service] ?? service)
                .join(" · ")}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
