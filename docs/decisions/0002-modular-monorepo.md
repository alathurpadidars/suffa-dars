# 0002 · Modular monorepo with pnpm + Turborepo

- **Status:** Accepted (11 Dec 2026: the project lead chose to proceed with the defaults; [I4](../00-open-questions.md#i-technology-and-infrastructure))
- **Date:** 2026-12-11
- **Related:** I4

## Context
Web (Next.js), API (Fastify), worker, shared schemas and docs change together. Separate repos multiply setup, versioning and access management for a small rotating team.

## Options considered
1. **One monorepo** (pnpm workspaces + Turborepo; Flutter in `apps/mobile`) — one clone, one CI, shared types; needs discipline about module boundaries.
2. **Separate repos** per app — clearer ownership, but types drift and onboarding is slower.
3. **Nx** monorepo — powerful, but more concepts to learn.

## Decision
Option 1. Inside the API, code is organised as **feature modules** (vertical slices) with an owner and README each; modules use each other only through exported services/events.

## Consequences
One place to learn. CI must use Turborepo caching and path filters so Flutter changes do not run web tests and vice versa.
