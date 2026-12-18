---
name: new-module
description: Scaffold a new SUFFA feature module (Fastify plugin, Drizzle tables, Zod schemas, web pages, tests, README with owner). Use when starting any new feature area such as doubts, quizzes or certificates.
---

# New feature module

Follow the module contract in `docs/04-architecture.md` §5 and the rules in `docs/22-modular-development-guide.md` (import rules, contract first; who owns what is the lanes table in `AGENTS.md`). A module is a vertical slice owned by one person with one backup.

## Steps

1. **Confirm the module** exists in `docs/04-architecture.md` §5 and its features in `docs/03-features-and-services.md`. If it is new, add it there first (same PR).
2. **Create the folder** `apps/api/src/modules/<module>/`:
   - `README.md` — purpose, **owner**, **backup owner**, tables owned, events emitted/consumed, permissions used, feature flag name, links to feature IDs.
   - `schemas.ts` — re-exports this module's Zod schemas. Write the schemas for every request and response in `packages/contracts/src/<module>.ts`, so the web app can import them too.
   - `repository.ts` — Drizzle queries for **this module's tables only**. Apply permission/track filters here.
   - `service.ts` — business logic. Takes the current user context; calls `can(user, '<module>.<action>', scope)`.
   - `routes.ts` — thin handlers under `/v1/<resource>`, using the Zod type provider; errors as problem+json.
   - `events.ts` — event names (`<module>.<past-tense-verb>`, e.g. `doubt.answered`) and payload types.
   - `index.ts` — Fastify plugin registering routes; exports the public service API used by other modules.
   - `<module>.test.ts` — for every route: happy path, forbidden (wrong role / wrong gender track / other batch), invalid input.
3. **Tables:** add `packages/db/src/schema/<module>.ts`, then use the `db-migration` skill.
4. **Permissions:** add new permission codes to the roles/permissions seed and to the matrix in `docs/02-users-and-roles.md`.
5. **Feature flag:** add `<module>.enabled` (default off in production) so unfinished work can merge.
6. **Web:** pages under `apps/web/app/[locale]/(<area>)/…` calling the API client from `packages/contracts`. Strings via `packages/i18n`, one file per module per language (use `i18n-strings`).
7. **Register** the plugin in `apps/api/src/app.ts`.
8. **Docs:** update the module table in `docs/04-architecture.md` if anything changed.
9. Run `pnpm lint && pnpm typecheck && pnpm test`.

## Never
- Query another module's tables directly.
- Put business rules in Next.js or Flutter.
- Merge without tests for the forbidden cases.
