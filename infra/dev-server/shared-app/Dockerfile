# syntax=docker/dockerfile:1
# Images for the shared dev app (decision log D-31, issue #111): the API, the
# website and the Firebase Auth emulator, from `main`. GitHub Actions builds them
# (.github/workflows/shared-app-images.yml), because the dev server has too little
# free memory to build Next.js. No settings or secrets are baked in: they come
# from the env files on the dev server (README.md).
#
#   docker build -f infra/dev-server/shared-app/Dockerfile --target api .
#   (targets: api, web, auth; run from the repository root)

ARG NODE_IMAGE=node:26-slim

FROM ${NODE_IMAGE} AS base
ENV CI=1 NEXT_TELEMETRY_DISABLED=1
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
# Node 25 and later come without corepack: install the pnpm that package.json names.
RUN npm install --global --no-fund --no-audit --prefix /pnpm-global \
      "$(node -p "require('./package.json').packageManager")" \
    && ln -s /pnpm-global/bin/pnpm /usr/local/bin/pnpm
# Download every package once, from the lockfile alone, so this layer is cached
# until the lockfile changes.
RUN pnpm fetch
COPY . .

# ---------------------------------------------------------------- the API
FROM base AS api-build
# A folder with the API and only what it needs to run (no test or build tools).
# It includes @suffa/db, whose migrate command `pnpm shared:update` runs.
RUN pnpm --filter @suffa/api deploy --prod /out

FROM ${NODE_IMAGE} AS api
# The API runs its TypeScript with tsx, as on a laptop: the version in pnpm-lock.yaml.
ARG TSX_VERSION=4.23.16
RUN npm install --global --no-fund --no-audit tsx@${TSX_VERSION} && npm cache clean --force
ENV NODE_ENV=development APP_ENV=development HOST=0.0.0.0 PORT=4000
COPY --from=api-build --chown=node:node /out /app
USER node
WORKDIR /app
EXPOSE 4000
CMD ["tsx", "src/server.ts"]

# ---------------------------------------------------------------- the website
FROM base AS web-build
RUN pnpm install --offline --frozen-lockfile --filter @suffa/web...
# The browser needs these addresses, and Next.js writes them into the build.
# Placeholders go in here; web-start.sh swaps them for the dev server's real
# addresses when the container starts, so the image names no machine.
ENV NEXT_OUTPUT_STANDALONE=1 \
    NEXT_PUBLIC_API_MODE=http \
    NEXT_PUBLIC_API_URL=https://suffa-placeholder-api.invalid \
    NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=https://suffa-placeholder-auth.invalid \
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-suffa
RUN pnpm --filter @suffa/web build

FROM ${NODE_IMAGE} AS web
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=web-build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=web-build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
COPY --chown=node:node infra/dev-server/shared-app/web-start.sh /usr/local/bin/web-start.sh
USER node
EXPOSE 3000
CMD ["sh", "/usr/local/bin/web-start.sh"]

# ---------------------------------------------------------------- sign-in emulator
FROM ${NODE_IMAGE} AS auth
# Same version as `pnpm dev:auth` (package.json).
RUN npm install --global --no-fund --no-audit firebase-tools@16.0.0 && npm cache clean --force
COPY --chown=node:node infra/dev-server/shared-app/firebase.json /emulator/firebase.json
COPY --chown=node:node infra/dev-server/shared-app/auth-start.sh /usr/local/bin/auth-start.sh
RUN mkdir -p /emulator/data && chown node:node /emulator/data
USER node
WORKDIR /emulator
EXPOSE 9099
# The emulator saves its accounts on Ctrl+C (SIGINT), not on Docker's usual SIGTERM.
STOPSIGNAL SIGINT
CMD ["sh", "/usr/local/bin/auth-start.sh"]
