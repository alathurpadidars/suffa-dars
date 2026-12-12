# 0003 · The API owns all business logic

- **Status:** Proposed
- **Date:** 2026-12-11

## Context
Next.js can talk to the database directly (server actions, route handlers). The Flutter app cannot, so logic written in Next.js would be duplicated or skipped on mobile.

## Decision
All reads/writes of business data go through the Fastify API. Next.js server components call the API (server-to-server, forwarding the user's session). Next.js keeps only UI logic.

## Consequences
One place for rules (gender tracks, permissions, payments). Slight latency from the extra hop — mitigated by hosting web and API in nearby regions and caching public pages.
