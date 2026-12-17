# apps/api: rules for agents

Read the root `AGENTS.md` first. This folder adds:

- **Owner:** lane 1 owns `src/app.ts`, `src/server.ts`, `src/env.ts` and `src/core/`. Each folder in `src/modules/` belongs to its lane. Do not change `src/core/` from a feature issue; open an issue for lane 1.
- **Errors:** throw `ApiProblem` (`src/core/errors.ts`) with a stable UPPER_SNAKE_CASE `code`. Never send error JSON by hand, never put internal details in `detail`.
- **Schemas:** every route gives Fastify Zod schemas for its params, query, body and responses, imported from `packages/contracts`. A route without a response schema can leak fields.
- **Settings:** a new setting goes in `src/env.ts` (with a safe default or a clear error) and in the root `.env.example` with a placeholder. Never read `process.env` anywhere else.
- **Imports:** relative imports without a file extension, as in the rest of the repo.
- **Permissions:** call `can(user, '<permission>', scope)` from `src/core/permissions.ts` in the service, before any read or write. Never compare role codes. A new permission goes in `packages/db/src/seed/roles.ts` and needs the lead's review.
- **Women's track:** every query that returns students or their data adds `trackFilter(<table>.track, user)`; a request for one record calls `assertTrackVisible(user, row.track)` (404, not 403). Add a test with `asDemoUser('demo-support')` (cannot see women) and `asDemoUser('demo-support-women')` (can).
- **Signed-in person:** `request.user` (a `RequestUser`, or null). Pass it to the service; the service calls `can()`, or `requireSignedIn()` for a person's own data. Never read the `Authorization` header yourself, and never trust a user id sent by the client.
- **Files and email:** use `app.storage` and `app.email` (`src/providers/`). Never import the AWS SDK, nodemailer or a provider's SDK in a module (the linter refuses it). Files go browser → storage with `presignUpload`, never through the API. Email text comes from `packages/i18n`, never hard-coded, and never religious content.
- **Drizzle:** import query helpers (`eq`, `and`, `sql` …) from `@suffa/db/orm`, never from `drizzle-orm` (the linter refuses it): there must be one copy of drizzle-orm.
- **Audit:** staff actions that change data call `recordAudit()` in the same transaction.
- **Database:** use `app.db` (from `src/core/db.ts`); a module queries only its own tables (root `AGENTS.md`, module contract).
- **Tests:** `buildTestApp()`, `asDemoUser()` and `signedInAs('demo-support')` (headers for a signed-in demo person) from `test/helpers.ts` with `app.inject()`. Tests never need the Firebase emulator. The database is PGlite in memory, seeded with the demo users; a test that changes data makes its own with `createTestDatabase()`. Cover signed out, forbidden, other gender track and invalid input, not only the happy path.
- **Commands:** `pnpm --filter @suffa/api dev | test | typecheck`.
