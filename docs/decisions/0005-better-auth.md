# 0005 · Better Auth, passwordless

- **Status:** Superseded by [0015](0015-firebase-auth-for-all-sign-in.md)
- **Date:** 2026-12-11
- **Related:** B4, ADR 0008

## Context
We need phone/WhatsApp/email OTP, Google sign-in, 2FA for staff, sessions for web (cookies) and mobile (tokens), and user data in our own Postgres.

## Options considered
1. **Better Auth** (open source TS library, runs inside our API) — plugins for email OTP, phone number OTP with a custom sender, 2FA, admin; Drizzle adapter; no per-user fees.
2. **Clerk / Auth0** — hosted, polished; monthly per-user costs, user data outside our DB, vendor lock-in.
3. **Supabase Auth / Firebase Auth** — good, but pulls in another platform.
4. **Build our own** — not safe for a student team.

## Decision
Better Auth inside the Fastify API, with our own OTP sender that routes to WhatsApp or SMS.

## Consequences
We own security updates — Dependabot alerts on `better-auth` are treated as high priority.
