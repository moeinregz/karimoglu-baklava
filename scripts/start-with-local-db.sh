#!/bin/sh
set -eu

volume=/data/karimoglu-postgres
if [ ! -f "$volume/cluster/PG_VERSION" ]; then
  exec node node_modules/next/dist/bin/next start -H 0.0.0.0 "$@"
fi

# A single PostgreSQL instance may use the persistent cluster.
exec 9>"$volume/instance.lock"
if ! flock -n 9; then
  echo "[local-db] Another release already holds the database disk." >&2
  exit 1
fi

bin="$volume/tools/$(cat "$volume/bin-path")"
if [ ! -x "$bin/pg_ctl" ]; then
  echo "[local-db] PostgreSQL tools are missing from the data disk." >&2
  exit 1
fi

postgres_libs="$bin/../lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
socket=$(mktemp -d /tmp/karimoglu-db-XXXXXXXX)
run_postgres() {
  if [ "$(id -u)" -eq 0 ]; then
    runuser -u nobody -- env "LD_LIBRARY_PATH=$postgres_libs" "$@"
  else
    LD_LIBRARY_PATH="$postgres_libs" "$@"
  fi
}
if [ "$(id -u)" -eq 0 ]; then
  chown nobody "$socket"
fi
server_pid=
postgres_started=
cleanup() {
  if [ -n "$server_pid" ]; then
    kill -TERM "$server_pid" 2>/dev/null || true
    wait "$server_pid" 2>/dev/null || true
  fi
  if [ -n "$postgres_started" ]; then
    run_postgres "$bin/pg_ctl" -D "$volume/cluster" -m fast -w stop >/dev/null 2>&1 || true
  fi
  rmdir "$socket" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 143' TERM
trap 'exit 130' INT

run_postgres "$bin/pg_ctl" -D "$volume/cluster" -l "$volume/postgres.log" \
  -o "-h '' -p 55439 -k $socket -c shared_buffers=32MB -c max_connections=20" -w start
postgres_started=yes

export DATABASE_URL="postgresql://karimoglu@localhost:55439/karimoglu?host=$socket"
export PG_SSL=false
echo "[local-db] PostgreSQL is running on the mounted data disk."
node node_modules/next/dist/bin/next start -H 0.0.0.0 "$@" &
server_pid=$!
wait "$server_pid"
