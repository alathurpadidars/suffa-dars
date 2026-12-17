---
name: api-endpoint
description: Add or change a SUFFA API endpoint contract-first (Zod contract, Fastify route, service with can() permission check, repository with the women's-track filter, tests). Use for any new or changed route in apps/api.
---

# API endpoint

Business logic lives in the API (`AGENTS.md` rule 8). Every endpoint is built in this order, so the web, the super admin and the Android app can build against the contract the same day.

Background: `docs/13-backend-api.md` (structure, errors, endpoint map), `docs/04-architecture.md` §7 (API style), the module's `README.md`.

## 1. Contract first: `packages/contracts/src/<module>.ts`
- A Zod schema for the path params, query, body and every response. Use the words in `docs/glossary.md` (`Course`, `Lesson`, `Plan`, `Enrolment` …).
- Ids are UUID strings. Times are ISO 8601 strings in UTC. Money is an integer number of paise (`amountMinor`) with `currency`; never a float.
- Export it from the package (`exports` in `packages/contracts/package.json`).
- This can merge first, on its own, so others can start.

## 2. Route: `apps/api/src/modules/<module>/routes.ts`
- Path `/v1/<plural-noun>`, kebab-case, nouns not verbs (`POST /v1/enrolments`, `GET /v1/courses/{slug}`).
- Give Fastify the Zod schemas (`params`, `querystring`, `body`, `response`) through the Zod type provider, so input is checked and the response is serialised from the schema (no extra fields leak).
- Keep the handler thin: take the request user, call the service, return the result.

## 3. Service: `service.ts`
- First line of every action: `await can(user, '<module>.<action>', scope)`. Check permissions, never role names (`AGENTS.md` rule 7). New permission codes go in the roles seed and in `docs/02-users-and-roles.md`.
- Business rules here, not in routes, Next.js or Flutter.
- Errors are problem+json with a stable `code` (UPPER_SNAKE_CASE, for example `ENROLMENT_GENDER_MISMATCH`), so clients can translate them. Throw the API's problem error type from `apps/api/src/core/errors.ts`; never build error JSON by hand.
- Payment or video status changes only from a verified webhook (`AGENTS.md` rule 5).

## 4. Repository: `repository.ts`
- Query **only this module's tables**. Use another module through its exported service.
- Apply the gender-track filter in the query itself (`AGENTS.md` rule 6). Without `women_track.view`, a staff member never receives a women's-track student, payment or doubt: lists leave them out, a request by id answers **404, not 403**, and creating one is refused.
- Personal-data reads that staff make (women's profiles, payments) write an audit log entry.

## 5. Tests: `<module>.test.ts`
With `app.inject`, for every route:
- the happy path, and that the response matches the contract;
- signed out → 401; missing permission → 403;
- other gender track → hidden from lists and 404 by id; other batch where it applies;
- invalid input → 400 problem+json with the right `code`;
- money stays an integer of paise.

## 6. Clients and docs
- The OpenAPI page (`/docs` in development) shows the new route from its schemas; check it.
- Web: add or update the http adapter in `apps/web/lib/api/<area>.http.ts`, and keep the mock in `lib/api/mock/` in step with the contract.
- Android (once `apps/mobile` exists): regenerate the Dart client from `openapi.json`.
- New area? Add it to the endpoint map in `docs/13-backend-api.md` §4 and the module `README.md`.

## Never
- Trust the client for prices, permissions, payment status or gender track.
- Return database rows directly: map them to the contract.
- Log tokens, cookies, codes or phone numbers.
