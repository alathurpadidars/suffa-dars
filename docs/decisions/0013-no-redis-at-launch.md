# 0013 · No Redis at launch

- **Status:** Accepted (11 Dec 2026: the project lead chose to proceed with the defaults; [R7](../00-open-questions.md#r-local-first-development-and-the-11-dec-evening-decisions))
- **Date:** 2026-12-11 (1448-07-02)
- **Deciders:** SUFFA Online (project lead), tech lead
- **Related:** I-series · [0002](0002-modular-monorepo.md), [0005](0005-better-auth.md)

## Context
The project lead asked: **"Should we implement Redis in the project?"** Redis is usually added for four jobs: a job queue, a cache, shared rate limits, and live messaging between servers. The team is four students who rotate every year, and the first batch is about 300 students.

## What each job uses instead

| Job | At launch | Why it is enough |
|---|---|---|
| Background jobs and schedules | **pg-boss** (queue inside PostgreSQL) | Jobs are written in the same transaction as the data, so a payment can never be saved without its "activate enrolment" job |
| Sessions | **PostgreSQL** (Better Auth tables) | A few hundred sign-ins a day |
| Rate limits | **`@fastify/rate-limit`** in memory, plus Firebase's own SMS limits | One or two API instances; a limit that is slightly loose across two instances is acceptable |
| Caching public pages | **Next.js cache + CDN** | Course pages change a few times a month |
| Permissions and feature flags | Loaded per request, flags cached in memory for 60 s | Small tables |
| Live chat and presence (phase 2) | **LiveKit data channels** | Already part of the live provider |

## Decision
**Do not add Redis now.** Fewer services means fewer things for a new student to install, learn, back up and debug. Cache, rate-limit and event code sit behind small interfaces in `apps/api/src/core/`, so a Redis (or Valkey) adapter can be added later without touching the modules.

## Add Redis when any one of these is true
1. The API runs on **3 or more instances** and rate limits must be exact across them.
2. A measured database query is slow **after** indexing, and the result can safely be a few seconds old.
3. The job queue passes roughly **50 jobs per second** for long periods, or PostgreSQL CPU is dominated by queue work.
4. We build our own real-time feature across servers (for example a doubt chat outside LiveKit) and PostgreSQL `LISTEN/NOTIFY` is not enough.
5. Monthly active students pass about **10,000** ([04 §12](../04-architecture.md#12-scaling-path)).

## Consequences
- One database to run, back up and monitor.
- If Redis is added later, write a new ADR, use a managed service in production, and add it to `infra/dev-server/docker-compose.yml` so development matches.
