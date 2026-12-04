#!/usr/bin/env bash
# Runs migrations + RLS tests against a disposable Postgres.
# Usage: npm run test:db            (spins up a temporary local cluster; needs Postgres binaries)
#        TEST_DATABASE_URL=postgres://... npm run test:db   (uses an existing EMPTY database)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
run_suite() {
  local url="$1"
  psql "$url" -v ON_ERROR_STOP=1 -q -f "$ROOT/supabase/tests/00_supabase_shim.sql"
  for f in "$ROOT"/supabase/migrations/*.sql; do psql "$url" -v ON_ERROR_STOP=1 -q -f "$f"; done
  psql "$url" -v ON_ERROR_STOP=1 -q -f "$ROOT/supabase/tests/rls_test.sql"
}
if [[ -n "${TEST_DATABASE_URL:-}" ]]; then run_suite "$TEST_DATABASE_URL"; exit 0; fi

PG_BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
[[ -x "$PG_BIN/initdb" ]] || { echo "Postgres binaries not found; set PG_BIN or TEST_DATABASE_URL" >&2; exit 1; }
TMP="$(mktemp -d)"; PORT="${PGPORT_TEST:-54329}"
AS=(); if [[ "$(id -u)" == "0" ]]; then chown postgres "$TMP"; AS=(runuser -u postgres --); fi
cleanup() { "${AS[@]}" "$PG_BIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
"${AS[@]}" "$PG_BIN/initdb" -D "$TMP/data" -U postgres --auth=trust >/dev/null
"${AS[@]}" "$PG_BIN/pg_ctl" -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" -w start >/dev/null
run_suite "postgresql://postgres@/postgres?host=$TMP&port=$PORT"
