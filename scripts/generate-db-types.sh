#!/usr/bin/env bash
set -euo pipefail

# Bevorzugt die offizielle Supabase-Generierung.
# Ohne laufendes lokales Projekt bleiben die committed Typen in src/types/database.ts gültig.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if npx --yes supabase --version >/dev/null 2>&1; then
  if npx supabase gen types typescript --local --schema public > "${ROOT}/src/types/database.ts"; then
    echo "Typen aus lokalem Supabase-Projekt erzeugt."
    exit 0
  fi
fi

echo "supabase gen types war nicht möglich. Bestehende Datei src/types/database.ts bleibt unverändert."
echo "Befehl nach Projekt-Link: npx supabase gen types typescript --linked --schema public > src/types/database.ts"
exit 1
