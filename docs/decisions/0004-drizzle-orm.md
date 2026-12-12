# 0004 · Drizzle ORM for database access and migrations

- **Status:** Accepted (11 Dec 2026: the project lead chose to proceed with the defaults; [I5](../00-open-questions.md#i-technology-and-infrastructure))
- **Date:** 2026-12-11
- **Related:** I5

## Context
Students need a typed, understandable way to query PostgreSQL and manage migrations.

## Options considered
1. **Drizzle** — SQL-like TypeScript, schema in TS, generates readable SQL migrations, light runtime.
2. **Prisma** — very beginner-friendly schema language and docs; heavier runtime, its own query language.
3. **Kysely / raw SQL** — maximum control, more to write.

## Decision
Drizzle, because the SQL it generates teaches real SQL skills that outlive any ORM, and migrations are plain SQL files students can review.

## Consequences
Slightly steeper start than Prisma; we provide examples in `packages/db/README.md` and the `db-migration` skill. Revisit if contributors struggle.
