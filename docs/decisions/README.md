# Architecture Decision Records (ADRs)

An ADR records **one important decision**: the context, the options, what we chose and why. Future student developers read these to understand *why* the system is the way it is, before changing it.

- File name: `NNNN-short-title.md` (next free number).
- Status: `Proposed` → `Accepted` → (later) `Superseded by NNNN` or `Deprecated`.
- Never delete or rewrite an accepted ADR; write a new one that supersedes it.
- Use [`template.md`](template.md), or the `write-adr` agent skill.

| ADR | Title | Status |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](0002-modular-monorepo.md) | Modular monorepo with pnpm + Turborepo | Accepted |
| [0003](0003-api-owns-business-logic.md) | API owns all business logic | Proposed |
| [0004](0004-drizzle-orm.md) | Drizzle ORM | Accepted |
| [0005](0005-better-auth.md) | Better Auth, passwordless | Superseded by 0015 |
| [0006](0006-video-in-platform.md) | Everything in-platform; LiveKit for live classes (Bunny Stream part superseded by 0011) | Accepted |
| [0007](0007-managed-hosting.md) | Managed hosting for production (amended by 0010) | Reopened: not chosen yet (D-12) |
| [0008](0008-sign-in-methods.md) | Sign-in methods at launch (SMS provider part superseded by 0012) | Accepted |
| [0009](0009-android-app-at-launch.md) | Android study app at launch | Accepted |
| [0010](0010-local-first-development.md) | Local-first development on a shared dev server; cloud only for production | Accepted |
| [0011](0011-cloudflare-stream.md) | Cloudflare Stream for recorded lessons | Accepted |
| [0012](0012-firebase-phone-otp.md) | Firebase Authentication for mobile-number (SMS) OTP | Accepted |
| [0013](0013-no-redis-at-launch.md) | No Redis at launch | Accepted |
| [0014](0014-resend-transactional-email.md) | Resend for transactional email; Mailpit in development | Accepted |
| [0015](0015-firebase-auth-for-all-sign-in.md) | Firebase Authentication for all sign-in (supersedes 0005; extends 0012) | Accepted |
