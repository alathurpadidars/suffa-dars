#!/usr/bin/env bash
# Create the one MinIO key that all developers share for development: user
# `suffa-dev`, allowed to read and write buckets but not to administer MinIO.
#
#   ./scripts/add-storage-key.sh
#
# Writes the key to developers/minio-shared-key.env. The secret is never
# printed. Run it again to replace the secret (then send everyone the new file).
set -euo pipefail

cd "$(dirname "$0")/.."

# MC can be overridden for testing; by default it runs the client container.
MC="${MC:-docker compose --progress quiet run --rm -T mc}"

user="suffa-dev"
secret="$(openssl rand -hex 20)"

# `mc admin user add` reads the access key and the secret from standard input,
# so the secret never appears on a command line.
printf '%s\n%s\n' "$user" "$secret" | $MC admin user add suffa >/dev/null

# Attaching a policy that is already attached is reported as an error, so
# check the result instead of trusting the exit code.
$MC admin policy attach suffa readwrite --user "$user" >/dev/null 2>&1 || true
if ! $MC admin user info suffa "$user" | grep -q readwrite; then
  echo "The key was created, but the 'readwrite' policy is not attached. See README.md, section 3." >&2
  exit 1
fi

mkdir -p developers
out="developers/minio-shared-key.env"
umask 077
cat > "$out" <<ENV
# Shared SUFFA development storage key. Private: do not share or commit.
# Add these two lines to the .env file at the root of your suffa-dars checkout.
S3_ACCESS_KEY_ID=${user}
S3_SECRET_ACCESS_KEY=${secret}
ENV

echo "Storage key '${user}' is ready."
echo "Written to infra/dev-server/${out} (secret not shown)."
