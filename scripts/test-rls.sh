#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_URL="${DATABASE_URL:-}"

if [[ -z "${DB_URL}" ]]; then
  if command -v psql >/dev/null 2>&1 && sudo -n -u postgres psql -d caravamo_stufe2 -c "select 1" >/dev/null 2>&1; then
    echo "DATABASE_URL fehlt; nutze lokale Datenbank caravamo_stufe2."
    sudo -u postgres psql -d caravamo_stufe2 -v ON_ERROR_STOP=1 -f "${ROOT}/supabase/tests/rls_check.sql"
    exit 0
  fi
  echo "DATABASE_URL ist nicht gesetzt. RLS-Tests brauchen eine lokale Postgres/Supabase-Datenbank."
  echo "Beispiel: DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres npm run test:rls"
  exit 1
fi

psql "${DB_URL}" -v ON_ERROR_STOP=1 -f "${ROOT}/supabase/tests/rls_check.sql"
