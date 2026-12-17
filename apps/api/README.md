# apps/api: the SUFFA API

Fastify in strict TypeScript. All business logic, permissions and the gender-track rules live here (`AGENTS.md` rule 8). Design: [docs/13-backend-api.md](../../docs/13-backend-api.md).

**Owner:** lane 1, Platform (Muhammed Navar). Feature modules in `src/modules/` belong to the lanes in `AGENTS.md`.

## Run it on your laptop

```bash
cp .env.example .env                     # once, at the root of the checkout
pnpm --filter @suffa/api dev             # or `pnpm dev` at the root for the API and the website
```

- <http://127.0.0.1:4000/healthz>: the API is up.
- <http://127.0.0.1:4000/readyz>: everything it needs answers (the database check comes with `packages/db`).
- <http://127.0.0.1:4000/docs>: the OpenAPI page, built from the Zod schemas (development only).

To point the website at it, set `NEXT_PUBLIC_API_MODE=http` in `apps/web/.env.local`.

## Folders

| Path                 | What                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------- |
| `src/server.ts`      | Starts the API: reads the root `.env`, checks the settings, listens, shuts down cleanly |
| `src/app.ts`         | `buildApp()`: core plugins, health routes, then the feature modules. Tests use it too   |
| `src/env.ts`         | Every setting, checked with Zod at start-up                                             |
| `src/core/errors.ts` | `ApiProblem` and the problem+json error handler                                         |
| `src/core/health.ts` | `GET /healthz` and `GET /readyz`                                                        |
| `src/modules/`       | Feature modules, one folder each ([README](src/modules/README.md))                      |
| `test/`              | `buildTestApp()` and the core tests                                                     |

## What every response does

- **Errors** are RFC 9457 problem+json with a stable `code` and the request's `traceId`. Throw `ApiProblem`; validation failures list each field with its code; unexpected errors answer 500 `INTERNAL_ERROR` and never show details.
- **Request ids:** every response has `x-request-id`, also in every log line as `traceId`. An incoming `x-request-id` is kept if it is well formed.
- **Logs** hide `authorization`, `cookie`, `x-csrf-token` and `set-cookie`.
- **CORS:** only the origins in `CORS_ORIGINS` may call with cookies.

## Tests

```bash
pnpm --filter @suffa/api test
pnpm --filter @suffa/api typecheck
```

Tests build the app with `buildTestApp()` and call it with `app.inject()`, so they need no port.

## Not decided yet

The production build and start command come with the hosting choice ([decision log](../../docs/decision-log.md) D-12). Until then `pnpm start` runs the TypeScript directly with `tsx`.
