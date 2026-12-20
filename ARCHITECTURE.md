# Caravamo — Architektur und Domänengesetze

Caravamo ist ein spezialisierter Marktplatz für Wohnmobile und Wohnwagen. Diese Datei ist verbindlich für jede Session.

## Stack

- Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui, Zod, Lucide
- Supabase in der EU (Daten, Auth, RLS)
- Cloudflare R2 für Medien und private Dokumente
- Stripe für Zahlungen und Rechnungsstellung
- Vercel Region `fra1`

## Fahrzeugtypen

Strikte Trennung: `motorhome` | `caravan` | `cabin` | `mobile_home`.

Wohnwagen (`caravan`) erhalten **niemals** Motor-, PS-, km-, Kraftstoff-, Getriebe-, Abgasnorm- oder Fahrerhaus-Felder. Filter, Formulare, JSON-LD und Feeds folgen derselben Trennung.

## Auth und anonyme Nutzung

Anonymes Suchen und Browsen darf **niemals** Supabase-Auth-Sessions oder anonyme User erzeugen. Das schützt vor der 100.000-MAU-Overage-Grenze. Auth entsteht nur bei bewusster Anmeldung.

## Datenbank

- Alle Tabellen liegen in `supabase/migrations/`, niemals nur im Dashboard.
- Jede Tabelle hat Row Level Security (RLS).
- Mandantendaten sind über `organization_id` gescoped.

## Medien

- Fahrzeugmedien ausschließlich über Cloudflare R2: WebP/AVIF in `thumb` / `card` / `full`, Voroptimierung beim Upload, 0 $/GB Egress.
- Private Dokumente nur über signierte URLs aus dem privaten R2-Bucket.
- Niemals Supabase Storage. Niemals Vercel Image Optimization (`images.unoptimized: true`).

## Caching

On-Demand-Revalidation mit `revalidatePath` / `revalidateTag`. Kein periodisches ISR-Revalidieren: ISR-Writes sind etwa 10× teurer als Reads.

## Abrechnung

Stripe Invoicing erstellt **keine** EN-16931-E-Rechnungen. Jede B2B-Abrechnung läuft über eine entkoppelte E-Rechnungs-Pipeline (XRechnung / ZUGFeRD ab 2.0.1, nicht MINIMUM/BASIC-WL) plus GoBD-Archiv.

## Recht und Fachkonstanten (Stand 12/2026)

- **Führerschein / Masse:** EU-Richtlinie (EU) 2025/2205 (4,25 t / Code 96.02) ist in DE noch **nicht** umgesetzt (Umsetzungsfrist 26.11.2028, Anwendung bis 26.11.2029). Aktuell gilt Klasse B = max. 3.500 kg.
- **Pkw-EnVKV:** `M1_PKW` Neuwagen (WLTP/CO2-Pflicht) getrennt von `M1_SA` Wohnmobil und `SE` Wohnanhänger (Ausnahmeprinzip besondere Zweckbestimmung).
- **G-607-Gasprüfung:** Pflicht-Transparenzmerkmal (Bußgeldrisiko 15–60 €).
- **GSR-II:** Assistenzsysteme ab 07/2026 erfassen.
- **Google Vehicle Ads (DE seit März 2026):** Consistency Triangle (HTML = JSON-LD = Feed). Fotos min. 800×600 px ohne Wasserzeichen. Verkaufte Fahrzeuge ausgegraut („Verkauft“) statt gelöscht/404.
- **DSA (EU) 2022/2065:** Art. 11/12/16 sofort; Art. 20/21/25/26/27/30 baulich vorsehen.
- **Zahlungsverkehr:** Kein eigenes Treuhand-/Kautionskonto (ZAG/PSD2). DAC7/PStTG nur auslösen, wenn verbindlicher Kauf oder Miete aktiviert wird.
- **Barrierefreiheit:** BFSG / EN 301 549 / WCAG 2.1 AA nativ ab Tag 1. Keine Overlay-Plugins.

## Feature-Flags

Standardmäßig aus: C2C, Miete, KI-Pilot, max. 15 Jahre, Wartungsmodus. Siehe `src/lib/feature-flags.ts`.
