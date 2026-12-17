# apps/api: the SUFFA API

Fastify in strict TypeScript. All business logic, permissions and the gender-track rules live here (`AGENTS.md` rule 8). Design: [docs/13-backend-api.md](../../docs/13-backend-api.md).

**Owner:** lane 1, Platform (Muhammed Navar). Feature modules in `src/modules/` belong to the lanes in `AGENTS.md`.

## Run it on your laptop

```bash
cp .env.example .env                     # once, at the root of the checkout; add your DATABASE_URL line from the dev server
pnpm db:migrate && pnpm db:seed          # once, then after every new migration
pnpm --filter @suffa/api dev             # or `pnpm dev` at the root for the API and the website
```

The API refuses to start without `DATABASE_URL`, and refuses any database that is not on the dev server (`ramshad-pc`) or this computer.

- <http://127.0.0.1:4000/healthz>: the API is up.
- <http://127.0.0.1:4000/readyz>: everything it needs answers (today: the database).
- <http://127.0.0.1:4000/docs>: the OpenAPI page, built from the Zod schemas (development only).
- <http://127.0.0.1:4000/v1/courses>: the courses, with their subjects and plans (after `pnpm db:seed`).

To point the website at it, set `NEXT_PUBLIC_API_MODE=http` in `apps/web/.env.local`.

## Sign in on your laptop

Sign-in is Firebase Authentication ([decision log](../../docs/decision-log.md) D-08). On your laptop it is the **Firebase Auth emulator**: no Google project, no real SMS, nothing leaves your computer.

1. In the root `.env`, keep `FIREBASE_PROJECT_ID=demo-suffa` and `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` (they are in `.env.example`).
2. In one terminal, start the emulator: `pnpm dev:auth`. The first time it downloads the Firebase tools, which takes a minute. Leave it running.
3. In another terminal, start the API: `pnpm --filter @suffa/api dev`. It logs "Sign-in uses the Firebase Auth emulator".
4. Get a sign-in token for a made-up phone number: `pnpm auth:token +919999000001`. It prints the token and a `curl` command for <http://127.0.0.1:4000/v1/me/account>, which shows the account it created.

The website and the Android app will sign in with Firebase themselves and send the token as `Authorization: Bearer <token>`. Every request with that header is checked; a bad or expired token answers 401. The first request of a new person creates their account (`src/core/auth.ts`). Session cookies for the website, WhatsApp codes and revoked-token checks come in phase 2.

## Folders

| Path                        | What                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| `src/server.ts`             | Starts the API: reads the root `.env`, checks the settings, listens, shuts down cleanly       |
| `src/app.ts`                | `buildApp()`: core plugins, health routes, then the feature modules. Tests use it too         |
| `src/env.ts`                | Every setting, checked with Zod at start-up                                                   |
| `src/core/errors.ts`        | `ApiProblem` and the problem+json error handler                                               |
| `src/core/health.ts`        | `GET /healthz` and `GET /readyz`                                                              |
| `src/core/db.ts`            | `app.db`, the Drizzle database from `packages/db`                                             |
| `src/core/auth.ts`          | Sign-in: checks the `Bearer` token, sets `request.user`, creates the account on first sign-in |
| `src/core/firebase.ts`      | The Firebase token check (the emulator in development)                                        |
| `src/core/rate-limit.ts`    | Requests per minute per internet address, checked before sign-in                              |
| `src/core/permissions.ts`   | `loadRequestUser()`, `can()` and `hasPermission()`                                            |
| `src/core/track.ts`         | The women's-track rule: `trackFilter()`, `assertTrackVisible()`                               |
| `src/core/audit.ts`         | `recordAudit()` for every staff action that changes data                                      |
| `src/core/locale.ts`        | The language a request asks for (`Accept-Language`: ml or en)                                 |
| `src/modules/`              | Feature modules, one folder each ([README](src/modules/README.md))                            |
| `src/cli/emulator-token.ts` | `pnpm auth:token`: a sign-in token from the emulator, for trying the API                      |
| `test/`                     | `buildTestApp()` and the core tests                                                           |

## What every response does

- **Errors** are RFC 9457 problem+json with a stable `code` and the request's `traceId`. Throw `ApiProblem`; validation failures list each field with its code; unexpected errors answer 500 `INTERNAL_ERROR` and never show details.
- **Request ids:** every response has `x-request-id`, also in every log line as `traceId`. An incoming `x-request-id` is kept if it is well formed.
- **Logs** hide `authorization`, `cookie`, `x-csrf-token` and `set-cookie`.
- **CORS:** only the origins in `CORS_ORIGINS` may call with cookies.
- **Rate limit:** one internet address may make `RATE_LIMIT_PER_MINUTE` requests a minute (600 unless set); after that the API answers 429 `RATE_LIMITED` with a `retry-after` header. It runs before sign-in, so a flood never reaches the token check or the database (`src/core/rate-limit.ts`).

## Permissions and the women's track

Services check **permissions, never role names** (`AGENTS.md` rule 7). The roles and what each one may do are in [`packages/db/src/seed/roles.ts`](../../packages/db/src/seed/roles.ts).

```ts
can(user, 'student.view'); // 401 if signed out, 403 if not allowed
can(user, 'doubt.answer', { subjectId }); // a teacher's role can be for one subject only
const rows = await db
  .select()
  .from(users)
  .where(and(eq(users.status, 'active'), trackFilter(users.track, user)));
assertTrackVisible(user, row.track); // one record: 404, never 403
await recordAudit(db, {
  actorUserId: user.id,
  action: 'enrolment.created_by_hand',
  entityType: 'enrolment',
  entityId,
});
```

- A role can be for everything (`global`) or for one course, batch or subject. A global role counts everywhere; a scoped one only inside its scope.
- Roles past their `expires_at` count for nothing. A suspended account has no permissions; a deleted one is treated as signed out.
- **Women's track:** staff without `women_track.view` never see women's-track records. Lists leave them out with `trackFilter()`, a request for one answers 404 with `assertTrackVisible()`, and records with no track yet are hidden too. Every repository that reads students, enrolments, doubts or payments uses it, with a test (`AGENTS.md` rule 6).

In a route, the signed-in person is `request.user` (null when signed out); pass it to the service, which calls `can()`.

## Tests

```bash
pnpm --filter @suffa/api test
pnpm --filter @suffa/api typecheck
```

Tests build the app with `buildTestApp()` and call it with `app.inject()`, so they need no port. The database is an in-memory PostgreSQL (PGlite) with every migration, the roles and the demo users, so tests need neither the dev server nor a network. `asDemoUser('demo-support')` gives you a seeded staff member with their permissions; the demo users are listed in [`packages/db/src/seed/demo-users.ts`](../../packages/db/src/seed/demo-users.ts).

## Not decided yet

The production build and start command come with the hosting choice ([decision log](../../docs/decision-log.md) D-12). Until then `pnpm start` runs the TypeScript directly with `tsx`.
