#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_NAME="${CARAVAMO_DB_NAME:-caravamo_stufe2}"

if ! command -v psql >/dev/null 2>&1; then
  echo "psql fehlt. Installiere PostgreSQL mit postgis, pg_trgm, vector und pgcrypto."
  exit 1
fi

if sudo -n -u postgres psql -c "select 1" >/dev/null 2>&1; then
  PSQL=(sudo -u postgres psql)
else
  PSQL=(psql)
fi

"${PSQL[@]}" -v ON_ERROR_STOP=1 -c "drop database if exists ${DB_NAME};" -c "create database ${DB_NAME};"
"${PSQL[@]}" -d "${DB_NAME}" -v ON_ERROR_STOP=1 -f "${ROOT}/supabase/tests/local_auth_bootstrap.sql"
for migration in "${ROOT}"/supabase/migrations/*.sql; do
  echo "Applying ${migration}"
  "${PSQL[@]}" -d "${DB_NAME}" -v ON_ERROR_STOP=1 -f "${migration}"
done
"${PSQL[@]}" -d "${DB_NAME}" -v ON_ERROR_STOP=1 -c "grant usage on schema extensions to public;" -c "grant execute on all functions in schema extensions to public;" || true
"${PSQL[@]}" -d "${DB_NAME}" -v ON_ERROR_STOP=1 -f "${ROOT}/supabase/seed.sql"
echo "Lokale Migrationen und Seed angewendet: ${DB_NAME}"
