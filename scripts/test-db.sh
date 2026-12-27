#!/usr/bin/env bash
# Testet die Migrationen in einer frischen lokalen Postgres-Datenbank. Nutzt PGHOST/PGUSER, falls gesetzt.
set -euo pipefail
cd "$(dirname "$0")/.."
DB="caravamo_test"
psql -q -d postgres -c "drop database if exists $DB" -c "drop role if exists anon" -c "drop role if exists authenticated" -c "drop role if exists service_role" -c "create database $DB"
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f supabase/tests/00_setup.sql
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
psql -q -d "$DB" -f supabase/tests/10_rules_test.sql 2>&1 | grep -v '^ *$\|(1 row)\|^-\+$\|t_assert\|t_expect_error\|act_as'
