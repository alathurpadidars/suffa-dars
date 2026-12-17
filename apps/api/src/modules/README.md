# API feature modules

One folder per feature area, each owned by one lane (`AGENTS.md`, "Team and lanes"). None exist yet: the first ones (users and roles, courses and plans) come in phase 1 steps 5 and 6.

A module folder holds `README.md` (owner, backup owner, tables, events, permissions), `index.ts`, `routes.ts`, `service.ts`, `repository.ts`, `schemas.ts`, `events.ts` and its tests. The rules:

- A module queries **only its own tables** and uses other modules through their exported service functions or events.
- Routes live under `/v1`, use the Zod schemas from `packages/contracts`, and stay thin.
- Every action checks a permission with `can()` in the service, and every repository applies the gender-track filter.

Start a module with the `new-module` skill and add endpoints with `api-endpoint` (both in `.agents/skills/`). Register it in `src/app.ts` with one line.
