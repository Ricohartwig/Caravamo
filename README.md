# Caravamo

Spezialisierter Fahrzeugmarktplatz für Wohnmobile und Wohnwagen.

## Stufe 1 — Fundament

- Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui
- Design-Tokens und interne Route `/dev/design-system`
- Typisierte Env-Validierung und Feature-Flags
- CI: Typecheck, Lint, Build

Verbindliche Domänenregeln: [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Entwicklung

```bash
cp .env.example .env.local
npm install
npm run dev
```

Qualität:

```bash
npm run lint
npx next typegen && npx tsc --noEmit
npm run build
```

Die Design-System-Seite ist lokal unter `/dev/design-system` erreichbar. In Produktion nur mit `ENABLE_DESIGN_SYSTEM=true`.

## Stufe 2 — Datenbankschema

Migrationen liegen in `supabase/migrations/`. Mandantendaten sind über `organization_id` gescoped. Wohnwagen haben keine Motorfelder.

Lokal mit Postgres (PostGIS, pgvector, pg_trgm, pgcrypto):

```bash
npm run db:local
npm run test:rls
```

Typen neu erzeugen, sobald ein lokales oder verknüpftes Supabase-Projekt existiert:

```bash
npx supabase gen types typescript --local --schema public > src/types/database.ts
```

Migrationen auf das eigene Supabase-Projekt anwenden (nicht automatisch durch CI):

```bash
npx supabase login
npx supabase link --project-ref <SUPABASE_PROJECT_REF>
npx supabase db push
```

Seed-Daten sind für lokale/Dev-Datenbanken gedacht und gehören nicht ungeprüft auf Produktion.
