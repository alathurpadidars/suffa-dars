#!/bin/sh
# Starts the shared dev app's website (Dockerfile, target "web").
# The build holds placeholder addresses; put in the dev server's real ones, set in
# compose.yml from shared-app/.env. Safe to run again: once swapped, nothing matches.
set -eu
: "${SUFFA_API_URL:?Set SHARED_APP_HOST in shared-app/.env (README.md)}"
: "${SUFFA_AUTH_URL:?Set SHARED_APP_HOST in shared-app/.env (README.md)}"
grep -rlE 'suffa-placeholder-(api|auth)\.invalid' apps/web/.next apps/web/server.js 2>/dev/null |
  while IFS= read -r file; do
    sed -i \
      -e "s#https://suffa-placeholder-api.invalid#${SUFFA_API_URL}#g" \
      -e "s#https://suffa-placeholder-auth.invalid#${SUFFA_AUTH_URL}#g" \
      "$file"
  done
exec node apps/web/server.js
