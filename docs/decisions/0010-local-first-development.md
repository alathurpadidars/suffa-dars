# 0010 · Local-first development on a shared dev server; cloud only for production

- **Status:** Accepted
- **Date:** 2026-12-11 (1448-07-02)
- **Deciders:** SUFFA Online (project lead)
- **Related:** I1, N2 · amends [0007](0007-managed-hosting.md) · details in [18-environment-setup](../18-environment-setup.md) and [`infra/dev-server`](../../infra/dev-server/README.md)

## Context
The first plan used cloud services from day one (preview deployments per pull request, a cloud staging database). The project lead decided: **"develop in a local environment, then switch to cloud in the production build"**, with **one computer set up as the environment for storage and database**. Tailscale and MinIO are already installed on it. Development starts on 11 Dec 2026 with four developers on personal laptops and lab machines.

## Options considered
1. **Shared dev server over Tailscale** — one computer runs PostgreSQL and MinIO; every developer runs the web app and API on their own machine and connects over the private Tailscale network. No cloud cost, nothing to install except Node and Tailscale, works on weak laptops. Needs the computer to be switched on, and care so developers do not break each other's data.
2. **Everything on each laptop with Docker** — fully independent and works offline, but needs 8 GB+ RAM and Docker on every machine, which lab machines may not allow.
3. **Cloud from day one** (previous plan) — closest to production, but costs money before there is a product and depends on the internet.

## Decision
- **Development:** option 1 is the default. Option 2 stays available for anyone who wants to work offline; it uses the same compose file.
- The dev server runs **PostgreSQL 18** and **MinIO** (S3-compatible storage), reachable **only through Tailscale**, never from the open internet or the dars Wi-Fi.
- **One database and one bucket per developer** (`suffa_<name>`, `suffa-<name>`), plus a shared pair (`suffa_shared`, `suffa-shared`) for demos.
- **Production runs in the cloud** as in [ADR 0007](0007-managed-hosting.md), with **Amazon S3** for files. The cloud is set up about two weeks before admissions open, not before.
- Code talks to storage through the **S3 API only** (`S3_ENDPOINT` setting), so moving from MinIO to S3 is a configuration change.
- No preview deployment per pull request. Reviewers read the diff, CI runs the tests, and UI changes carry screenshots.

## Consequences
- **Only seed and test data** may live on the dev server. Real student data exists only in production.
- The dev server is a personal computer today. It must be **on during the Thursday to Saturday build block**, and the setup is a compose file in the repo so it can move to another machine in an hour ([20-handover](../20-handover-and-maintenance.md)).
- Tailscale's free Personal plan allows **6 users** (checked 11 Dec 2026). Each developer joins with their **own** account; logins are never shared.
- Services that call us back (Razorpay, Cloudflare Stream, WhatsApp) need a public HTTPS address. In development this is **Tailscale Funnel**, switched on only while testing a webhook.
- **MinIO's community edition is no longer maintained** (source-only since Oct 2025, repository archived in 2026). That is acceptable for development with seed data. The version is pinned, it is never exposed publicly, and it is never used in production.
- A shared machine means a shared failure. A nightly `pg_dump` of every database is kept for 7 days; developers can always rebuild their own database with `pnpm db:migrate && pnpm db:seed`.
- Revisit if the team grows past 6 developers, or if the dev server is unavailable more than once a month.
