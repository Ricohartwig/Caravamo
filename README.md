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
