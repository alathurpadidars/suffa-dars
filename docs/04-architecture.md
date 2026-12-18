# 04 · Architecture

## 1. Goals that shaped the design

1. **Everything inside SUFFA** (decided): students never need an outside app or link ([ADR 0006](decisions/0006-video-in-platform.md)).
1. **Maintainable by student teams across generations** → popular, well-documented tools; one language (TypeScript) for web and API; strict module boundaries; few moving parts.
2. **Ready in 8 weeks for a lean MVP**, then grow without rewrites.
3. **Low running cost** for a students' association.
4. **Good experience on phones and slow networks** in India and the Gulf.
5. **Privacy** for students, especially women's track data.

## 2. Tech stack

| Layer | Choice | Version (Dec 2026) | Why |
|---|---|---|---|
| Language | **TypeScript** (strict; no plain JavaScript source files) | 7.x | One language for web + API; types catch mistakes students make |
| Runtime | **Node.js LTS** | 26 LTS (24 LTS also fine) | Long-term support until 2029 |
| Web frontend | **Next.js** (App Router, React Server Components) | 16.5 | Your choice; SEO for public pages, fast portals |
| UI kit | **Tailwind CSS + shadcn/ui** (Radix) | latest | Copy-in components students can read and change |
| Backend API | **Fastify** | 5.12 | Your choice; fast, plugin system maps perfectly to modules |
| Validation / contracts | **Zod** + `fastify-type-provider-zod` + `@fastify/swagger` | Zod 4 | One schema → validation, TS types, OpenAPI docs, Dart client |
| Database | **PostgreSQL** | 18 (or newest the host supports) | Your choice |
| ORM / migrations | **Drizzle ORM + drizzle-kit** | 0.45+ | SQL-like, light, no binary engine; migrations as SQL files students can read. 🟡 (I5) |
| Auth | **Firebase Authentication** for every sign-in method; our API checks the token and keeps users, roles and sessions in our Postgres | — | One sign-in system for SMS, Google and email ([ADR 0015](decisions/0015-firebase-auth-for-all-sign-in.md)) |
| Background jobs | **pg-boss** (queue in Postgres) | latest | No Redis needed ([ADR 0013](decisions/0013-no-redis-at-launch.md)); retries, cron |
| Object storage | **Amazon S3** (ap-south-1 Mumbai) in production; **MinIO** on the dev server in development | — | Your choice; PDFs, images, voice doubts, video masters. Code uses the S3 API only, so the switch is a setting ([ADR 0010](decisions/0010-local-first-development.md)) |
| Video (recorded) | **Cloudflare Stream**, played in our own player | — | Your choice ([ADR 0011](decisions/0011-cloudflare-stream.md)); see [05-video-platform](05-video-platform.md) |
| Video (live, later phase) | **LiveKit** (Cloud; open source) — React + Flutter SDKs | — | Live classes inside SUFFA, recorded to our storage ([ADR 0006](decisions/0006-video-in-platform.md)). Not in phase 1: the launch has recorded lessons only (decision log D-05) |
| Payments | **Razorpay** | API v1 | Your choice; UPI + cards + international |
| OTP delivery | **Firebase Authentication** for SMS OTP (web + Android) + **WhatsApp Business Platform** (authentication templates) for WhatsApp OTP | — | Phone and WhatsApp OTP required at launch ([ADR 0008](decisions/0008-sign-in-methods.md)); Firebase chosen for SMS ([ADR 0012](decisions/0012-firebase-phone-otp.md)) |
| Email | **Resend** (HTTPS API) in staging and production; **Mailpit** on the dev server in development | — | Your choice ([ADR 0014](decisions/0014-resend-transactional-email.md)); sign-in codes, invitations, receipts, reminders. See [24-email](24-email.md) |
| Push | **Firebase Cloud Messaging** | — | Free; Android, iOS, web (same Firebase project as phone OTP) |
| Mobile | **Flutter** (stable), Riverpod, go_router, Dio | stable channel | Your choice; see [14](14-mobile-app.md) |
| Monorepo | **pnpm workspaces + Turborepo** | pnpm 10+, turbo 2 | Shared packages, cached builds |
| Lint/format | **Biome** | latest | One fast tool instead of ESLint + Prettier |
| Tests | **Vitest**, **Playwright**, Fastify `inject`, `flutter test` | — | |
| Dev network | **Tailscale** (free Personal plan, up to 6 users) | — | Private network between developers and the dev server; Funnel for webhook tests |
| CI/CD | **GitHub Actions** | — | Free for the org's private repos within limits |
| Errors | **Sentry** (free tier) | — | Web, API, Flutter SDKs |
| Analytics | **Plausible** or **Umami** (privacy-friendly) | — | No personal tracking |
| Uptime | **Better Stack / UptimeRobot** (free) | — | Alerts to WhatsApp/Telegram/email |

> Pin exact versions in `package.json`, `.nvmrc` and `.fvmrc` (Flutter) when scaffolding. Upgrade deliberately, one tool per PR.

## 3. System context

```mermaid
flowchart LR
  S[Students<br/>web + app] --> P((SUFFA<br/>Online Dars))
  T[Teachers / staff] --> P
  V[Visitors] --> P
  P --> RZ[Razorpay]
  P --> CF[Cloudflare Stream]
  P --> S3[(Amazon S3<br/>MinIO in development)]
  P -.->|later phase| LK[LiveKit<br/>live classes]
  P --> EM[Email - Resend]
  P --> FCM[Push - FCM]
  P --> WA[WhatsApp Business API<br/>OTP + notifications]
  P --> FB[Firebase Auth<br/>all sign-in]
  P --> GG[Google sign-in]
```

## 4. Containers

```mermaid
flowchart TB
  subgraph Clients
    W[Next.js web app<br/>public site · student · teacher · admin]
    M[Flutter app<br/>Android · iOS]
  end
  subgraph Backend
    API[Fastify API<br/>/v1 REST + OpenAPI]
    WK[Worker<br/>pg-boss jobs, cron]
  end
  DB[(PostgreSQL)]
  S3[(S3 bucket<br/>MinIO in dev)]
  CF[Cloudflare Stream]
  FB[Firebase Auth]
  RZ[Razorpay]

  W -- server-side fetch / cookies --> API
  M -- HTTPS + bearer token --> API
  API --> DB
  WK --> DB
  API -- presigned URLs --> S3
  W -. direct upload with presigned URL .-> S3
  API -- upload URL, sign token --> CF
  CF -- ready webhook --> API
  W -. phone OTP .-> FB
  M -. phone OTP .-> FB
  API -- verify ID token --> FB
  RZ -- payment webhook --> API
  API -- orders, refunds --> RZ
  W -. HLS playback .-> CF
  M -. HLS playback .-> CF
```

**Key rules**

- **All business logic lives in the API.** Next.js renders pages and calls the API; it does not talk to the database directly. (The Flutter app then gets exactly the same behaviour.)
- **Files never pass through our servers.** Uploads go straight to storage (S3 / MinIO) or Cloudflare Stream with short-lived signed URLs.
- **Webhooks are the source of truth** for payment and encoding status; client "success" screens only display.
- **Long work runs in the worker** (emails, PDF generation, reconciliation, video post-processing).

## 5. Modules

Each module is a **vertical slice**: its own API routes, service, database tables, web pages and tests, plus a `README.md` with owner and backup owner. Modules talk to each other only through **exported service functions or events**, never by reading another module's tables directly.

| Module | Owns tables | Depends on | Phase |
|---|---|---|---|
| `auth` | users, auth_sessions, accounts, two_factors | — | P1 |
| `users` | profiles, roles, permissions, user_roles, invitations | auth | P1 |
| `curriculum` | programs, program_years, subjects, kitabs, modules | — | P1 |
| `batches` | batches, batch_subjects, teacher_assignments, sessions (schedule), hijri_overrides, holidays | curriculum, users | P1 |
| `enrolments` | applications, enrolments, coupons, scholarships | batches, payments | P1 |
| `payments` | orders, payments, refunds, receipts, webhook_events | enrolments (event) | P1 |
| `media` | media_assets, asset_links | — | P1 |
| `learning` | lesson_progress, bookmarks, notes | batches, media | P1 |
| `live` | live_sessions, live_attendance | batches | Later (D-05: no live classes in phase 1) |
| `content` | pages, announcements, posts | — | P1 |
| `notifications` | notifications, notification_prefs, device_tokens, message_log | users | P1 |
| `audit` | audit_logs | — | P1 |
| `doubts` | doubts, doubt_answers, doubt_attachments | learning, media | P2 |
| `assessments` | quizzes, questions, attempts, exams, grades | curriculum, batches | P2–P3 |
| `attendance` | attendance_records | learning, live | P2 |
| `finance` | ledger_entries, expenses, expense_categories, payouts, budgets | payments | P3 |
| `certificates` | certificate_templates, certificates | assessments | P4 |
| `reports` | (read-only views) | many | P3 |

```mermaid
flowchart LR
  auth --> users
  users --> batches
  curriculum --> batches
  batches --> enrolments
  payments -- "payment.captured event" --> enrolments
  batches --> learning
  media --> learning
  batches --> live
  learning --> doubts
  learning --> attendance
  live --> attendance
  curriculum --> assessments
  assessments --> certificates
  payments --> finance
```

**Module contract** (enforced by review and lint rules):

```
apps/api/src/modules/<module>/
  README.md          ← purpose, owner, backup owner, tables, events, decisions
  index.ts           ← Fastify plugin: registers routes; exports public service API
  routes.ts          ← HTTP handlers only (thin)
  service.ts         ← business logic (pure where possible)
  repository.ts      ← Drizzle queries for THIS module's tables only
  schemas.ts         ← re-exports this module's Zod schemas, written in packages/contracts/src/<module>.ts
  events.ts          ← events this module emits / listens to
  jobs.ts            ← background jobs (optional)
  <module>.test.ts   ← tests
```

Modules can be **switched off by feature flag**, so a half-finished module can be merged safely.

Who owns which module, the import rules and the step-by-step recipe are in the [modular development guide](22-modular-development-guide.md).

## 6. Monorepo layout

```
suffa-dars/
├── apps/
│   ├── web/                 Next.js — public site, student, teacher, admin portals
│   ├── api/                 Fastify — REST API + webhooks
│   ├── worker/              pg-boss worker (same codebase as api, separate process)
│   └── mobile/              Flutter app (managed with FVM, not part of pnpm)
├── packages/
│   ├── db/                  Drizzle schema, migrations, seed (incl. curriculum import)
│   ├── contracts/           Zod schemas + generated OpenAPI → TS client
│   ├── ui/                  shared React components + design tokens
│   ├── i18n/                ml / en / ar message catalogues
│   ├── hijri/               Hijri date utilities + admin overrides
│   └── config/              tsconfig, biome, shared constants
├── docs/                    ← you are here
├── infra/
│   └── dev-server/          compose file + scripts for the shared dev server
│                            (PostgreSQL, MinIO, Mailpit) — see its README
├── .github/
│   ├── workflows/           ci.yml, deploy-*.yml
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
├── .agents/skills/          project agent skills (see docs/10); copied to .claude/skills/
├── AGENTS.md · CLAUDE.md    agent and contributor rules (AGENTS.md is the source)
└── README.md
```

## 7. API style

- **REST + JSON**, versioned under `/v1`. OpenAPI generated at `/docs` (staff only in production).
- Resource names in plural kebab-case: `/v1/batches/{batchId}/sessions`.
- Errors follow **RFC 9457 problem+json**: `{ type, title, status, detail, code }`.
- Pagination: cursor-based (`?cursor=…&limit=20`).
- Idempotency key header for payment-creating requests.
- All times in **UTC ISO-8601** over the wire; clients convert to local time + Hijri.
- Dart client for Flutter generated from the OpenAPI spec (`openapi-generator` dart-dio).

Details: [13-backend-api](13-backend-api.md).

## 8. Authentication and authorisation

- **Firebase Authentication** for every sign-in method. The API (`/v1/auth/*`) checks the Firebase token and starts our session: Next.js uses a session cookie on the same parent domain (e.g. `app.` and `api.` subdomains) with a CSRF token; Flutter sends a bearer token ([ADR 0015](decisions/0015-firebase-auth-for-all-sign-in.md)).
- **Phone (SMS) OTP** is verified by Firebase on the client; the API checks the Firebase ID token and then creates our own session ([ADR 0012](decisions/0012-firebase-phone-otp.md)). Firebase never decides roles or permissions.
- Authorisation = **permission check** (`can(user, 'doubt.answer', { batchId })`) in the service layer, using roles → permissions from the database, cached per request.
- Row-level filtering for gender tracks and batch scopes is done in repositories, with tests.

## 9. Hosting and environments

✅ **Decided** (11 Dec 2026, [ADR 0010](decisions/0010-local-first-development.md)): **develop locally, use the cloud only for production.** Development data lives on one **dev server** (a computer at the dars) reached over Tailscale.

> ⏳ **Hosts not chosen yet** (decision log D-12; ADR 0007 is reopened). The earlier assumption was managed platforms, because nobody in a volunteer student team should have to patch servers. The table below keeps that earlier assumption until the hosts are chosen after the local base is ready.

| Environment | Purpose | Web + API + worker | Database | Files | Video | Deploys |
|---|---|---|---|---|---|---|
| **Local** | Each developer's daily work | `pnpm dev` on the developer's machine | Own database `suffa_<name>` on the **dev server** | Own MinIO bucket on the dev server | Cloudflare Stream **dev** account | — |
| **Shared demo** | Show work to teachers and committee before the cloud exists | `main` branch running on the dev server | `suffa_shared` | `suffa-shared` bucket | dev account | Tech lead pulls `main` after the weekly merge |
| **Staging** (cloud, from ≈ 1 Jan 2027) | Final checks with real services, UAT | Not chosen yet (D-12) | Not chosen yet (D-12) | S3 staging bucket | dev account | On merge to `main` |
| **Production** (cloud, before admissions open) | Real users | Not chosen yet (D-12) | Not chosen yet (D-12) | S3 (Mumbai) | Cloudflare Stream **production** account | Manual promote with tag `vX.Y.Z` |

How to set up a developer machine and the dev server: [18-environment-setup](18-environment-setup.md) and [`infra/dev-server`](../infra/dev-server/README.md).

**Running cost**

| Piece | Service | Est. monthly cost |
|---|---|---|
| Development | Dev server (existing computer), Tailscale free plan, MinIO | $0 |
| Video, development account | Cloudflare Stream, 1,000 min stored | $5 |
| Web (Next.js), production | Not chosen yet (D-12) | — |
| API + worker, production | Not chosen yet (D-12) | — |
| PostgreSQL, production | Not chosen yet (D-12) | — |
| Files, production | AWS S3 Mumbai + Glacier for masters | $2–5 |
| Video (recorded), production | Cloudflare Stream | $50–75 at 300 students (grows with minutes watched) |
| Video (live, later phase, D-05) | LiveKit Cloud (Ship plan) | $50–70, only once live classes start |
| Email | Resend ([24 §11](24-email.md#11-limits-and-cost)) | $0 on the free plan while building; $20 (Pro) from admissions |
| Monitoring | Sentry free, UptimeRobot free | $0 |
| Domain + DNS | Registrar + Cloudflare DNS (free) | ~₹1,500/year |
| OTP + notifications | Firebase SMS + WhatsApp Business Platform | ~$30–60 (depends on how many students choose SMS) |
| **Total in production** | | **≈ $170–300 / month (≈ ₹14,000–25,000)**, an earlier estimate that includes the three hosts above; redo it once they are chosen (D-12) |

Until the cloud is switched on (≈ 1 Jan 2027) the running cost is about **$5 a month**.

> ⏳ The total above was worked out with Amazon SES for email (about $1). Resend's Pro plan adds about **$19 a month** (≈ ₹1,600) once real students arrive ([ADR 0014](decisions/0014-resend-transactional-email.md)). `TODO(lead): confirm with the budget (Q7)`; the budget in [07](07-finance.md) is not changed yet.

**Alternative (all-AWS, phase 3+ if needed):** ECS Fargate or App Runner + RDS PostgreSQL + CloudFront, all in Mumbai. More control and data residency, but needs more DevOps skill. Revisit when monthly users > 5,000 or cost > ₹25,000/month.

> Prices change; re-check before signing up. Keep every account under an **ADSA-owned email** (I2).

## 10. Domains

> 🟡 **Assumption** (Q9):

| Host | Serves |
|---|---|
| `suffaonline.xx` (TBD) | Public site + portals (Next.js) |
| `api.suffaonline.xx` | Fastify API |
| `staging.suffaonline.xx` | Staging |

Video is served from Cloudflare Stream's own address (`customer-<code>.cloudflarestream.com`), so no media subdomain is needed. In development everyone uses `localhost` and the dev server's Tailscale name `suffa-dev`.

## 11. Cross-cutting concerns

| Concern | Approach |
|---|---|
| **i18n** | `next-intl` on web, Flutter `intl`/ARB on mobile; message catalogues in `packages/i18n`; Malayalam, English, Arabic (RTL) |
| **Time & calendar** | Store UTC; display user time zone + Hijri date; `packages/hijri` with admin overrides per month |
| **Logging** | Fastify's pino logger, JSON logs with request IDs; never log OTPs, tokens or full phone numbers |
| **Config** | Environment variables validated with Zod at startup (`env.ts`); `.env.example` documents every variable |
| **Feature flags** | `feature_flags` table + admin UI; cached 60 s |
| **Rate limiting** | `@fastify/rate-limit` (in memory) on auth, OTP, doubts, payments; Firebase's own limits for SMS |
| **Caching** | Next.js caching for public pages; **no Redis at launch** — the signs that mean "add it" are in [ADR 0013](decisions/0013-no-redis-at-launch.md) |
| **Backups** | Production (host not chosen yet, D-12): the database host's point-in-time restore + nightly `pg_dump` to S3 (encrypted), monthly restore drill. Dev server: nightly `pg_dumpall`, kept 7 days |
| **Accessibility** | WCAG 2.2 AA target; see [11-ui-ux](11-ui-ux.md) |
| **Security** | See [19-security-privacy-legal](19-security-privacy-legal.md) |

## 12. Scaling path

| Stage | Users | Changes |
|---|---|---|
| Launch | < 1,000 | Defaults above |
| Growth | 1,000–10,000 | 2+ API instances, read replica, CDN caching, review video cost per student |
| Large | 10,000+ | Move to AWS (ECS/RDS) or a bigger plan of the chosen host; Redis cache; search engine (Meilisearch) for doubts/FAQ |

## 13. Architecture decisions

| ADR | Title | Status |
|---|---|---|
| [0001](decisions/0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](decisions/0002-modular-monorepo.md) | Modular monorepo with pnpm + Turborepo | Accepted |
| [0003](decisions/0003-api-owns-business-logic.md) | API owns all business logic; Next.js calls the API | Proposed |
| [0004](decisions/0004-drizzle-orm.md) | Drizzle ORM for database access and migrations | Accepted |
| [0005](decisions/0005-better-auth.md) | Better Auth, passwordless | Superseded by 0015 |
| [0006](decisions/0006-video-in-platform.md) | Everything in-platform; LiveKit for live (Bunny part superseded by 0011) | Accepted |
| [0007](decisions/0007-managed-hosting.md) | Managed hosting for production: not chosen yet (D-12) | Reopened |
| [0008](decisions/0008-sign-in-methods.md) | Sign-in: WhatsApp OTP + SMS OTP + email OTP + Google at launch | Accepted |
| [0009](decisions/0009-android-app-at-launch.md) | Android study app at launch | Accepted |
| [0010](decisions/0010-local-first-development.md) | Local-first development on a shared dev server; cloud only for production | Accepted |
| [0011](decisions/0011-cloudflare-stream.md) | Cloudflare Stream for recorded lessons | Accepted |
| [0012](decisions/0012-firebase-phone-otp.md) | Firebase Authentication for mobile-number (SMS) OTP | Accepted |
| [0013](decisions/0013-no-redis-at-launch.md) | No Redis at launch | Accepted |
| [0014](decisions/0014-resend-transactional-email.md) | Resend for transactional email; Mailpit in development | Accepted |
| [0015](decisions/0015-firebase-auth-for-all-sign-in.md) | Firebase Authentication for all sign-in (supersedes 0005) | Accepted |
