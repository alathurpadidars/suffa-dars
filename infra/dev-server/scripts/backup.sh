#!/usr/bin/env bash
# Dump every database on the dev server and keep the last 7 days.
# Schedule it nightly (cron, launchd or Windows Task Scheduler); see README.md.
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p backups
# One file per minute: a second run in the same minute replaces the first.
stamp="$(date +%Y%m%d-%H%M)"
out="backups/suffa-dev-${stamp}.sql.gz"
umask 077

# PG_DUMPALL can be overridden for testing; by default it runs in the container.
PG_DUMPALL="${PG_DUMPALL:-docker compose exec -T postgres pg_dumpall -U suffa_admin}"

# Write to a .part file first, so a failed run never leaves a file that looks
# like a good backup.
trap 'rm -f "${out}.part"' EXIT
$PG_DUMPALL | gzip > "${out}.part"
mv "${out}.part" "$out"

find backups -name 'suffa-dev-*.sql.gz' -mtime +7 -delete
echo "Backup written to infra/dev-server/${out}"
