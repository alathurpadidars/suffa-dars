# apps/api: rules for agents

Read the root `AGENTS.md` first. This folder adds:

- **Owner:** lane 1 owns `src/app.ts`, `src/server.ts`, `src/env.ts` and `src/core/`. Each folder in `src/modules/` belongs to its lane. Do not change `src/core/` from a feature issue; open an issue for lane 1.
- **Errors:** throw `ApiProblem` (`src/core/errors.ts`) with a stable UPPER_SNAKE_CASE `code`. Never send error JSON by hand, never put internal details in `detail`.
- **Schemas:** every route gives Fastify Zod schemas for its params, query, body and responses, imported from `packages/contracts`. A route without a response schema can leak fields.
- **Settings:** a new setting goes in `src/env.ts` (with a safe default or a clear error) and in the root `.env.example` with a placeholder. Never read `process.env` anywhere else.
- **Imports:** relative imports without a file extension, as in the rest of the repo.
- **Tests:** `buildTestApp()` from `test/helpers.ts` with `app.inject()`. Cover signed out, forbidden, other gender track and invalid input, not only the happy path.
- **Commands:** `pnpm --filter @suffa/api dev | test | typecheck`.
