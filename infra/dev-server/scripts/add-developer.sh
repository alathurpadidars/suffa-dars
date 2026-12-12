#!/usr/bin/env bash
# Create (or reset the password of) one developer's database on the dev server.
#
#   ./scripts/add-developer.sh ahmad
#
# Makes role `suffa_ahmad`, database `suffa_ahmad` and storage bucket
# `suffa-ahmad`, and writes the settings to developers/ahmad.env. The password
# is never printed. Send that file to the developer privately (password
# manager), not in a group chat.
# Run it again with the same name to give that developer a new password; their
# data is kept.
set -euo pipefail

name="${1:-}"
if [[ ! "$name" =~ ^[a-z][a-z0-9]{1,19}$ ]]; then
  echo "Usage: $0 <name>   (2-20 lowercase letters or digits, starting with a letter)" >&2
  exit 1
fi
if [[ "$name" == "admin" ]]; then
  # suffa_admin is the server's own superuser; this script must never touch it.
  echo "The name 'admin' is reserved. Choose another name." >&2
  exit 1
fi

cd "$(dirname "$0")/.."

# Read one non-secret setting from .env (host name and port only).
env_value() {
  [[ -f .env ]] || return 0
  grep -E "^$1=" .env | tail -n 1 | cut -d= -f2- | tr -d '\r' || true
}
host="$(env_value DEV_SERVER_HOST)"
host="${host:-suffa-dev}"
port="$(env_value POSTGRES_PORT)"
port="${port:-5432}"

role="suffa_${name}"
db="suffa_${name}"
bucket="suffa-${name}"
password="$(openssl rand -hex 16)"

# PSQL can be overridden for testing; by default it runs inside the container.
PSQL="${PSQL:-docker compose exec -T postgres psql -U suffa_admin -d postgres}"

$PSQL -v ON_ERROR_STOP=1 --quiet <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${role}') THEN
    CREATE ROLE ${role} LOGIN;
  END IF;
END
\$\$;
ALTER ROLE ${role} PASSWORD '${password}';
SELECT 'CREATE DATABASE ${db} OWNER ${role}'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '${db}') \gexec
-- Also covers a database that already existed under another owner, such as
-- suffa_shared, which the server creates on first start.
ALTER DATABASE ${db} OWNER TO ${role};
REVOKE ALL ON DATABASE ${db} FROM PUBLIC;
-- Repeated here for servers that were first started before these were added.
REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
REVOKE CONNECT ON DATABASE template1 FROM PUBLIC;
SQL

mkdir -p developers
out="developers/${name}.env"
umask 077
cat > "$out" <<ENV
# SUFFA development settings for ${name}. Private: do not share or commit.
# Copy these lines into the .env file at the root of your suffa-dars checkout.
DATABASE_URL=postgres://${role}:${password}@${host}:${port}/${db}
S3_ENDPOINT=http://${host}:9000
S3_REGION=us-east-1
S3_BUCKET=${bucket}
S3_FORCE_PATH_STYLE=true
SMTP_URL=smtp://${host}:1025
ENV

echo "Database ${db} is ready."
echo "Settings written to infra/dev-server/${out} (password not shown)."

# Storage bucket, through the MinIO client container (no `mc` needed on this
# computer). MC can be overridden for testing; SKIP_BUCKET=1 skips this step.
if [[ "${SKIP_BUCKET:-}" != "1" ]]; then
  MC="${MC:-docker compose --progress quiet run --rm -T mc}"
  if $MC mb --ignore-existing "suffa/${bucket}" >/dev/null; then
    echo "Storage bucket ${bucket} is ready."
  else
    echo "Could not create the bucket '${bucket}'. Is MinIO running? See README.md, section 3." >&2
    exit 1
  fi
fi
