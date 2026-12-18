# 0007 · Managed hosting for phase 1

- **Status:** Reopened: hosting is not chosen yet (decision log D-12, 17 Dec 2026). The choice below is kept as the earlier proposal and is not in use. Staging and production hosts are chosen after the local base is ready. Earlier status: Accepted (11 Dec 2026: the project lead chose to proceed with the defaults; I1). Since [0010](0010-local-first-development.md) this applies to **production only**; development is local-first
- **Date:** 2026-12-11
- **Related:** I1, Q7

## Context
Nobody on a rotating student team should need to patch Linux servers at night.

## Decision
Vercel (Next.js), Railway (API + worker), Neon or Railway Postgres, AWS S3 (Mumbai). All accounts owned by ADSA emails.

## Consequences
Higher unit cost than a VPS, much lower operational risk. Revisit at > 5,000 monthly users or > ₹20,000/month cost; the all-AWS path is described in [04-architecture §9](../04-architecture.md#9-hosting-and-environments).
