# 22 · Modular Development Guide

**For the four developers building SUFFA, and for every team that inherits it.**

Four people can only build one product at the same time if each person owns a clear piece, the pieces meet at agreed edges, and nobody has to wait for anybody. This guide explains how SUFFA is cut into pieces (**modules**), who owns which piece (**seats**), the rules at the edges (**contracts**), and the weekly way of working. Read it once fully, then keep sections 3, 8 and 17 open while you work.

> The code is not scaffolded yet. Code samples show the **shape** every module must have; the scaffold PR makes the helper names real and updates this page if they differ.

## 1. The idea in one picture

A **module** is a vertical slice: everything one feature area needs, from the database table to the screen, owned by one person.

```mermaid
flowchart TB
  subgraph Clients
    WEB[apps/web pages<br/>per module]
    APP[apps/mobile features<br/>per module]
  end
  CON[packages/contracts<br/>Zod schemas = the agreed edge]
  subgraph API[apps/api/src/modules]
    direction LR
    M1[auth]
    M2[curriculum]
    M3[payments]
    M4[learning]
  end
  subgraph DB[PostgreSQL]
    direction LR
    T1[(auth tables)]
    T2[(curriculum tables)]
    T3[(payments tables)]
    T4[(learning tables)]
  end
  WEB --> CON
  APP --> CON
  CON --> API
  M1 --> T1
  M2 --> T2
  M3 --> T3
  M4 --> T4
  M3 -. "event: payment.captured" .-> M4
  M4 -- "calls exported function" --> M2
```

Three things make this work:

1. **A module touches only its own tables.** It reaches other modules through their exported functions or through events.
2. **Clients touch only contracts.** Web pages and app screens know the API's request and response shapes, nothing else.
3. **Every module has one owner and one backup**, written in its `README.md`.

## 2. The four seats

A **seat** is a responsibility, not a person. A seat has **no fixed term**: a developer may hold it for all their years at the dars (usually seven) and keep it after they become an alumnus. A seat changes hands only when its holder steps down, and then by the handover steps in [20](20-handover-and-maintenance.md#3-handover-and-the-yearly-review). Seats were sized so that each has about the same work before launch.

| Seat | Name | Owns (API modules + their web pages) | Also owns | Backup for | Review partner |
|---|---|---|---|---|---|
| **A** | **Platform and identity** (tech lead) | `auth`, `users` (profiles, roles, permissions), `audit`, `apps/api/src/core` | Repo, CI, dev server, cloud production, releases; `packages/contracts` tooling, `packages/db` tooling, `packages/config` | C | C |
| **B** | **Learning** | `curriculum`, `batches` (schedule, Hijri), `media` (Cloudflare Stream, storage), `learning` (player, progress, notes); later `doubts`, `live` | `packages/hijri`, `packages/i18n` | D | D |
| **C** | **Admissions and money** | `content` (public site), `enrolments`, `payments` (Razorpay), `notifications`; later `finance` | `packages/ui` and design tokens; web app shell and navigation | A | A |
| **D** | **Android app** | `apps/mobile` (every app feature) | Generated Dart API client, Firebase app setup, Play Console, push on the device | B | B |

> ☑️ **Default accepted 11 Dec** ([R1](00-open-questions.md#r-local-first-development-and-the-11-dec-evening-decisions)): the four developers include the Android developer. If there are four web developers **and** a separate Flutter developer, split seat B into "curriculum + batches" and "media + learning".

**Write the names here in the PR that assigns the seats:**

| Seat | Developer | GitHub username | Backup |
|---|---|---|---|
| A | _to fill_ | | |
| B | _to fill_ | | |
| C | _to fill_ | | |
| D | _to fill_ | | |

What "owning" means:

- You decide how the module is built inside, within the rules of this guide.
- You review every pull request that touches it.
- Its `README.md`, tests and docs are true because you keep them true.
- You are the first person asked when it breaks.

What "backup" means: you have run the module, read its README, and **merged at least one change in it every month**. A backup who has never touched the code is not a backup.

## 3. Ten rules

| # | Rule | Why |
|---|---|---|
| 1 | **A module reads and writes only its own tables.** | Otherwise nobody can change a table without breaking someone else |
| 2 | **Other modules are used through `index.ts` exports or events.** Never import another module's `repository.ts` or `service.ts` file. | The exported functions are a promise; inner files are free to change |
| 3 | **Contract first.** The Zod schema for a request and response is agreed and merged before the screen or the app code is built. | Web and app can build while the API is still being written |
| 4 | **Business rules live in `service.ts`.** Not in routes, not in Next.js, not in Flutter. | One place to fix, same behaviour on web and app (hard rule 8 in `CLAUDE.md`) |
| 5 | **Check permissions, not roles:** `can(user, 'lesson.publish', scope)`. | The committee can invent new roles without code changes |
| 6 | **Track privacy in the repository.** Any query that can return women's-track data filters by the caller's permission and track, and has a test. | Hard rule 6 |
| 7 | **TypeScript only, strict.** No `any` without a comment that explains it. | Types are the cheapest reviewer we have |
| 8 | **No text in code.** Every user-facing string is a key in `packages/i18n` in Malayalam and English. | Two languages from day one |
| 9 | **Unfinished work merges behind a feature flag.** Branches live days, not weeks. | Long branches are where four-person teams lose weeks |
| 10 | **Docs change in the same pull request.** Module README, these docs, an ADR for big choices. | Next year's developer was not in the room |

And the rule above all rules: **never write or "improve" religious content** in code, seed data, tests or examples. Use the academic team's files or a `TODO(academic)` placeholder (hard rules 1 and 2).

## 4. Anatomy of a module

```
apps/api/src/modules/<module>/
  README.md          purpose, owner, backup, tables, events, permissions, flag
  index.ts           Fastify plugin + the ONLY exports other modules may use
  routes.ts          HTTP in, HTTP out. No rules, no SQL
  service.ts         the rules: permission checks, decisions, events
  repository.ts      SQL (Drizzle) for THIS module's tables only
  schemas.ts         re-exports this module's contracts from packages/contracts
  events.ts          events this module emits, and its handlers for others' events
  jobs.ts            background jobs (optional)
  <module>.test.ts   tests

packages/contracts/src/<module>.ts     Zod request/response schemas (web imports these too)
packages/db/src/schema/<module>.ts     Drizzle tables owned by this module
packages/i18n/messages/<lang>/<module>.json
apps/web/app/[locale]/(...)/...        this module's pages
apps/mobile/lib/features/<module>/     this module's app screens (seat D)
```

The example below is an **announcements** feature inside the `content` module.

**Contract** (`packages/contracts/src/content.ts`): agreed first, imported by API, web and (through OpenAPI) the app.

```ts
import { z } from 'zod';

export const Announcement = z.object({
  id: z.uuid(),
  title: z.string(),
  body: z.string(),
  audience: z.enum(['all', 'men', 'women']),
  publishedAt: z.iso.datetime().nullable(),
});
export type Announcement = z.infer<typeof Announcement>;

export const CreateAnnouncement = z.object({
  titleMl: z.string().min(1).max(120),
  titleEn: z.string().min(1).max(120),
  bodyMl: z.string().min(1),
  bodyEn: z.string().min(1),
  audience: z.enum(['all', 'men', 'women']),
});
export const ListAnnouncements = z.object({ items: z.array(Announcement) });
```

**Table** (`packages/db/src/schema/content.ts`): created with the `db-migration` skill.

```ts
import { sql } from 'drizzle-orm';
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const announcements = pgTable('announcements', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  titleMl: text('title_ml').notNull(),
  titleEn: text('title_en').notNull(),
  bodyMl: text('body_ml').notNull(),
  bodyEn: text('body_en').notNull(),
  audience: text('audience').notNull(), // 'all' | 'men' | 'women' (check constraint in the migration)
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdBy: uuid('created_by').notNull(), // a user id; we never join the users table from here
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
```

**Repository** (`repository.ts`): SQL only. The track filter lives here.

```ts
import { and, desc, inArray, isNotNull } from 'drizzle-orm';
import { announcements } from '@suffa/db/schema/content';
import type { Ctx } from '../../core/context';

export async function listPublished(ctx: Ctx) {
  return ctx.db
    .select()
    .from(announcements)
    .where(and(isNotNull(announcements.publishedAt), inArray(announcements.audience, ctx.visibleAudiences)))
    .orderBy(desc(announcements.publishedAt))
    .limit(50);
}
```

**Service** (`service.ts`): the rules.

```ts
import { can } from '../../core/permissions';
import { notFound } from '../../core/errors';
import type { Ctx } from '../../core/context';
import { AnnouncementPublished, emit } from './events';
import * as repo from './repository';

export async function publish(ctx: Ctx, id: string) {
  await can(ctx.user, 'announcement.publish'); // throws 403 problem+json
  const row = await repo.markPublished(ctx, id, new Date());
  if (!row) throw notFound('ANNOUNCEMENT_NOT_FOUND');
  await emit(ctx, AnnouncementPublished, { announcementId: row.id, audience: row.audience });
  return toDto(row, ctx.locale);
}
```

**Routes** (`routes.ts`): thin.

```ts
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { Announcement, ListAnnouncements } from './schemas';
import * as service from './service';

export const routes: FastifyPluginAsyncZod = async (app) => {
  app.get('/v1/announcements', { schema: { response: { 200: ListAnnouncements } } }, async (req) =>
    service.list(req.ctx),
  );
  app.post(
    '/v1/announcements/:id/publish',
    { schema: { params: z.object({ id: z.uuid() }), response: { 200: Announcement } } },
    async (req) => service.publish(req.ctx, req.params.id),
  );
};
```

**Public face** (`index.ts`): the plugin, plus the only functions other modules may call.

```ts
import type { FastifyPluginAsync } from 'fastify';
import { routes } from './routes';

export const contentModule: FastifyPluginAsync = async (app) => {
  if (!app.flags.isOn('content.enabled')) return;
  await app.register(routes);
};

// Public API for other modules. Keep it small; every export is a promise to keep.
export { listPublished as listPublishedAnnouncements } from './service';
```

## 5. What may import what

| File | May import | Must not import |
|---|---|---|
| `routes.ts` | own `schemas`, own `service`, `core/*` | `repository`, `packages/db`, any other module |
| `service.ts` | own `repository`, own `events`, `core/*`, **other modules' `index.ts`** | other modules' inner files; Fastify `request` / `reply` |
| `repository.ts` | `packages/db` (own schema file only), `core/db` | other modules' schema files |
| `events.ts`, `jobs.ts` | own `service`, `core/events`, other modules' **event definitions** | other modules' repositories |
| `apps/web` | `packages/contracts`, `packages/ui`, `packages/i18n`, `packages/hijri` | `packages/db`, anything in `apps/api` |
| `apps/mobile` | the generated API client | — |
| `packages/*` | other packages below them | anything in `apps/*` |

```mermaid
flowchart LR
  routes --> service --> repository --> dbschema[packages/db<br/>own schema file]
  service --> otherIndex[other module's index.ts]
  service --> events
  routes --> schemas --> contracts[packages/contracts]
  web[apps/web] --> contracts
  mobile[apps/mobile] -. generated client .-> contracts
```

These rules are checked by a script in CI (`pnpm check:boundaries`) and by the reviewer. If a rule blocks you, the design needs a conversation, not an exception.

**Foreign keys:** a column may reference another module's `id` (the database then keeps the data honest), but your code never joins or queries that other table. Ask the owning module through its exported function.

## 6. How modules talk to each other

| Need | Use | Example |
|---|---|---|
| "I need a fact **now** to answer this request" | Call the other module's **exported function** | `learning` asks `enrolments.isActive(userId, batchId)` before returning a lesson |
| "Something happened; others may react **later**" | Emit an **event** | `payments` emits `payment.captured`; `enrolments` activates the seat; `notifications` sends the receipt |
| "A report needs data from many modules" | The `reports` module calls each module's exported read function | Never a cross-module SQL join |

**Events** are the reason a payment can never be "paid but not enrolled":

```ts
// modules/payments/events.ts
export const PaymentCaptured = defineEvent(
  'payment.captured',
  z.object({ orderId: z.uuid(), enrolmentId: z.uuid(), amountMinor: z.number().int() }),
);

// modules/enrolments/events.ts
on(PaymentCaptured, async (event, ctx) => {
  await service.activate(ctx, event.enrolmentId); // safe to run twice
});
```

- An event is saved in the **outbox table in the same transaction** as the change that caused it, then delivered by the worker (pg-boss). No Redis is involved ([ADR 0013](decisions/0013-no-redis-at-launch.md)).
- Names: `<thing>.<past-tense verb>`: `payment.captured`, `lesson.published`, `enrolment.activated`.
- Handlers must be **idempotent**: receiving the same event twice changes nothing the second time.
- The payload is a contract. Add fields freely; never rename or remove one that someone listens to.
- A module's README lists the events it emits and the events it handles.

Avoid circles: if A calls B and B calls A, one of the two calls should be an event.

## 7. Contract first: how four people work in parallel

```mermaid
sequenceDiagram
  participant O as Module owner (API)
  participant C as Consumer (web page or seat D)
  participant M as main branch
  Note over O,C: Thursday sync: agree what the screen needs
  O->>M: Contract PR - Zod schemas + route that returns seed/example data
  C-->>O: Reviews the shapes (same day)
  M-->>C: OpenAPI + TypeScript types + Dart client regenerate
  par Build at the same time
    O->>M: Real service, repository, tests
  and
    C->>M: Screen or app feature against the contract
  end
  Note over O,C: Friday integration hour: run both together, fix the edges
```

1. **Agree at the Thursday sync** which endpoints each screen needs this week. Write them in the issue.
2. The module owner opens a **contract PR the same day**: schemas in `packages/contracts`, and a route that returns example data from the seed. It is small, so the consumer reviews it within hours.
3. Once merged, the TypeScript client and the Dart client regenerate. The web page and the app screen are built against the real shapes.
4. The owner replaces the example with the real implementation. The consumer notices nothing.

**Changing a contract later**

| Change | Allowed? | How |
|---|---|---|
| Add an optional field or a new endpoint | Any time | Normal PR; tell the consumers |
| Add a required request field, rename, remove, change a type | Only with the consumers' review | Add the new field beside the old one, move the clients, remove the old one in a later release |
| After the Android app is in students' hands | Old app versions keep calling the old shape | Keep old fields until the minimum supported app version has moved ([14 §4](14-mobile-app.md#4-release)) |

## 8. Recipe: one feature from issue to merge

1. **Issue** with a user story, acceptance criteria and the `mod:` label ([09 §3](09-sdlc-and-workflow.md#3-issues)). Size S or M; split anything larger.
2. **Branch:** `feat/<module>-<short-name>` from fresh `main`.
3. **Permissions:** does it need a new permission code? Add it to the seed and to the matrix in [02](02-users-and-roles.md).
4. **Contract:** write or extend the Zod schemas; open the contract PR if a consumer is waiting.
5. **Database:** edit your module's schema file, then `pnpm db:generate --name <what>` and **read the SQL** (`db-migration` skill). `pnpm db:migrate` runs it on **your** database on the dev server.
6. **Repository:** the queries, with the track and batch filters.
7. **Service:** permission check first, then the rule, then the event.
8. **Routes:** thin handlers using the schemas.
9. **Tests:** see [section 11](#11-tests-every-module-must-have). Run `pnpm test --filter <module>`.
10. **Screen:** page in `apps/web` using the typed client; strings in `packages/i18n` in **ml and en** (`i18n-strings` skill); check at 360 px width.
11. **Flag:** new feature areas start behind `<module>.enabled`.
12. **Docs:** module README (tables, events, permissions), and any of these docs that became untrue.
13. **Pull request:** fill the template, add screenshots in Malayalam and English, ask your review partner. Fix review comments the same evening when you can.
14. **After merge:** delete the branch, move the issue to Done, tell seat D if a contract they use changed.

`pnpm lint && pnpm typecheck && pnpm test` must pass on your machine before you ask for review. CI runs the same.

## 9. Database: your tables, your database

**Ownership.** Each table belongs to exactly one module ([04 §5](04-architecture.md#5-modules), [06](06-database.md)). The schema file `packages/db/src/schema/<module>.ts` is edited only by that module's owner or with their review.

**Your own database.** On the dev server each developer has a private database (`suffa_<name>`). Your migrations and experiments affect nobody else. `pnpm db:reset` rebuilds it in a minute. Nobody ever points their `.env` at another developer's database, and `suffa_shared` is migrated only from `main` by seat A.

**Migrations with four people**

| Situation | What to do |
|---|---|
| You need a schema change | One migration per PR, generated, never hand-written; label the PR `db-migration` |
| Two PRs both add a migration | The first one merges. The second deletes its generated migration, rebases on `main`, runs `pnpm db:generate` again, then `pnpm db:reset` |
| A merged migration was wrong | Never edit it. Write a new migration that fixes it |
| Renaming or dropping a column | Expand → move → contract over two releases (`db-migration` skill, step 5) |
| You pulled `main` and things break | `pnpm db:migrate`; if your database has old experiments, `pnpm db:reset` |

Keep migration PRs **small and fast**: open, review and merge within a day, so the next person is not stuck behind you. Say "migration coming in `<module>`" in the team channel when you start one.

**Seed data** (`packages/db/seed/`) is how every developer gets the same starting world: roles and permissions, the curriculum from `docs/academics/data/*.csv`, two demo batches, and test users for every role and both tracks. If your feature needs data to be testable, add it to the seed in the same PR. Never seed real people.

## 10. Shared packages without collisions

| Package | Owner | How others change it |
|---|---|---|
| `packages/contracts` | Each module owner for their own file; seat A for the tooling | Edit only your module's file |
| `packages/db` | Each module owner for their own schema file; seat A for the tooling and seed runner | Same |
| `packages/ui` | Seat C | Need a new shared component? Open a small PR to `packages/ui` first, or ask C. Do not copy a component into your pages |
| `packages/i18n` | Seat B | **One file per module per language** (`messages/ml/payments.json`), so two people never edit the same file. Keys: `<module>.<screen>.<element>` |
| `packages/hijri` | Seat B | Everyone formats dates through it; nobody does Hijri maths elsewhere |
| `packages/config` | Seat A | Changes affect everyone: announce first |
| `apps/web` shell, navigation, layouts | Seat C | Adding your pages to the menu is a one-line PR C reviews |
| `apps/api/src/core` | Seat A | Propose the change in an issue; core changes need A's review |

Rule of thumb: **a pull request should touch one module plus, at most, its own files in the shared packages.** If it touches three modules, it is three pull requests.

## 11. Tests every module must have

| Test | What it proves |
|---|---|
| **Service unit tests** | The rules: prices, dates, limits, state changes |
| **Route: happy path** | A permitted user gets the right response shape |
| **Route: not signed in** | 401 |
| **Route: forbidden** | A signed-in user without the permission gets 403 |
| **Route: other track / other batch** | A men's-track student or staff member cannot see women's-track data, and the reverse; a student cannot see another batch |
| **Route: invalid input** | 400 with a problem+json body and a stable `code` |
| **Event handlers twice** | Handling the same event two times has the same result as once |
| **Webhooks** (payments, media) | Wrong signature is rejected; a repeated event is ignored |

Tests run against a real PostgreSQL (a throwaway database in CI, a `_test` schema locally) with outside services mocked. Test helpers live in `apps/api/test/`: `asUser('student-men')`, `asUser('teacher')`, factories for batches and enrolments.

Seat D mirrors this in Flutter: widget tests for each screen state (loading, data, empty, error, signed out) and an integration test for sign-in → open lesson.

## 12. Who builds what, week by week

Dates are Friday to Thursday, so each week ends with the Thursday sync. Milestones are in [08](08-timeline-and-roadmap.md).

| Week | Seat A · Platform | Seat B · Learning | Seat C · Admissions and money | Seat D · Android |
|---|---|---|---|---|
| **1** · 11–17 Dec | Monorepo scaffold, CI, dev server, API core (env, errors, db, health) | Schema v0 + curriculum seed from the CSVs; Cloudflare Stream spike (upload, signed play) | Web shell: layout, i18n ml/en, design tokens, UI kit; Razorpay test account | Flutter scaffold, theme, l10n, router; local Firebase Auth emulator; Play Console |
| **2** · 18–24 Dec | `auth`: email OTP, Google, Firebase SMS exchange (against the local emulator); start `users` | `curriculum` API + admin import; start `batches` | Public site: home, course pages from the catalogue API, policies | Sign-in in the app (emulator → our session); Dart client pipeline |
| **3** · 25–31 Dec | Roles and permissions (`can`), profile completion, WhatsApp OTP (if Meta has approved); **Firebase project created, real SMS tested on phones** | `batches` + Hijri schedule generator; `media`: Stream upload from admin | `enrolments`: application form → Razorpay order → webhook → active seat | My Courses and lesson list against contracts |
| **4** · 1–7 Jan | **Cloud production**: Vercel, Railway, Neon, S3, domain, deploy pipeline, backups, monitoring | Signed playback; lesson page with player, progress and resume | Receipts; admin screens for enrolments and payments; live Razorpay keys | Lesson player (HLS, audio mode, resume), notes PDF |
| **9 Jan** | **Admissions open in production** | | | |
| **5** · 8–14 Jan | Admin users and roles; `audit`; auth hardening; support the admissions flow | Notes PDFs; My Courses and schedule on web; lesson release job | Fix what admissions reveal; email and WhatsApp notifications | Schedule screen; progress sync; push on the device |
| **6** · 15–21 Jan | Staging and UAT accounts; rate limits; security checklist ([19 §3](19-security-privacy-legal.md#3-security-baseline-checklist-before-launch)) | Minimal doubts (text); admin media library and QA status | Class reminders, push backend, PWA install | Ask a doubt, profile and receipts; **closed testing starts 20 Jan** |
| **7** · 22–28 Jan | Fix UAT findings; load test script | Fix UAT findings; first month of lessons uploaded with the media team | Fix UAT findings; refund request flow (manual approval) | Fix tester findings; **submit to Play 25 Jan** |
| **8** · 29 Jan–4 Feb | Security review, restore drill, **code freeze 4 Feb** | Content QA, usability panel fixes | Usability panel fixes, support desk ready | Production rollout prepared; force-update screen tested |
| **8 Feb** | **Launch, 1 Ramadan 1448** | | | |

If a seat finishes early, it takes the oldest open bug in the module it backs up, not a new feature.

The plan is tight ([08 §6](08-timeline-and-roadmap.md#6-capacity-reality-check)). When a week slips, say so at the next sync and cut scope there; do not carry the slip silently.

## 13. The weekly rhythm

| When | What | Who |
|---|---|---|
| **Thursday after Asr** (30 min, at the lab) | Sync: each seat demos what merged, picks this week's issues, and agrees the contracts other seats need | All four |
| Thursday evening | Contract PRs opened and reviewed | Owners + consumers |
| **Thursday night to Friday** | Build. Pair on the hard edges: A with C (sign-in meets checkout), B with D (lesson API meets the app player) | All |
| **Friday after Isha** (1 hour) | **Integration hour:** everyone pulls `main`, runs the whole product, tries this week's flows on a phone, files bugs with the `mod:` label | All four |
| **Saturday before 9:30 AM** | Merge window closes; seat A updates the shared demo on the dev server (later: staging and the weekly release) | Seat A |
| Weekday evenings | Reviews (answer within 48 hours), small fixes, docs | Each |
| Any day | One line in the team channel: **done / next / blocked** | Each |

Three habits that keep four people fast:

- **Blocked for 30 minutes? Ask.** Post the question with what you tried.
- **Push every evening**, even unfinished, to your branch. A laptop is not a backup.
- **Merge small.** A PR that sits for three days is a problem for everyone; split it or ask for a pairing review.

## 14. Reviews and pull requests

| What changed | Who reviews |
|---|---|
| Code inside one module | That seat's review partner (A↔C, B↔D) |
| `auth`, `payments`, permissions, anything touching women's-track visibility | Review partner **and** seat A (or the mentor when A is the author) |
| A database migration | Review partner **and** seat A |
| A contract used by the app | Seat D is one of the reviewers |
| `core`, CI, shared config | Seat A; if A is the author, any other seat plus the mentor |

The repository's [`.github/CODEOWNERS`](../.github/CODEOWNERS) file encodes this so GitHub asks the right people automatically. Today it lists only the project lead; the seat lines below are in it as comments, to switch on in the PR that fills the seat table in §2 (then also turn on "require code owner review", [27 §2](27-github-repository-rules.md#2-the-main-ruleset)):

```
/apps/api/src/modules/auth/         @seat-a-username @seat-c-username
/apps/api/src/modules/payments/     @seat-c-username @seat-a-username
/apps/api/src/modules/learning/     @seat-b-username @seat-d-username
/apps/mobile/                       @seat-d-username @seat-b-username
/packages/db/                       @seat-a-username
```

Reviewers look in this order: correct → safe (permissions, track privacy, money) → migrations → readable → tested → documented. Be kind and specific. Branch names, commit style and the PR template are in [09](09-sdlc-and-workflow.md#4-git-workflow).

## 15. Feature flags and unfinished work

- Every module has a flag `<module>.enabled`. The plugin registers nothing when the flag is off, and the web menu hides the module's pages.
- Flags default **on in development**, and **off in production** until the owner and seat A switch them on.
- Smaller switches inside a module are named `<module>.<feature>` (`payments.coupons`).
- A flag that has been on in production for two releases is removed, with its dead code.

Flags are what let you merge on Saturday even when the feature is half done.

## 16. Module README and "module done"

Every `apps/api/src/modules/<module>/README.md` uses this shape:

```markdown
# <module>

**Owner:** <name> (seat X) · **Backup:** <name> · **Flag:** `<module>.enabled`

## What it does
Two or three sentences in plain words.

## Tables it owns
- `table_name`: what a row means

## Public functions (index.ts)
- `functionName(args)`: what it promises

## Events
- Emits: `thing.happened` (payload)
- Handles: `other.thing_happened` → what it does

## Permissions it checks
- `thing.action`: who normally has it

## Outside services
- Which provider, which test mode, which webhook

## Decisions and gotchas
- Links to ADRs; things the next owner must know
```

A module is **done for a phase** when:

- [ ] Every feature ID planned for the phase works on web (and in the app where planned)
- [ ] All tests in [section 11](#11-tests-every-module-must-have) exist and pass
- [ ] Strings exist in ml and en; screens checked at 360 px and with large text
- [ ] README is true; events and permissions are listed
- [ ] The backup has merged at least one change in it
- [ ] Sentry shows no unexplained errors from it for a week

## 17. Common mistakes

| Mistake | What to do instead |
|---|---|
| "I just need one column from their table" → joining another module's table | Ask that module to export a function; it takes them ten minutes |
| Checking `user.role === 'admin'` | `can(user, 'thing.action', scope)` |
| A rule written in a React component or a Flutter widget | Move it to the service; the client only shows what the API says |
| Trusting the browser that "payment succeeded" | Only the verified Razorpay webhook activates an enrolment (hard rule 5) |
| Money as `number` rupees or a float | Integer paise in `amount_minor` (hard rule 4) |
| Returning women's-track rows and hiding them in the UI | Filter in the repository, test it |
| Malayalam text typed into JSX | An i18n key in ml and en |
| A giant PR on Saturday morning | Several small PRs during the week, behind a flag |
| Editing a merged migration | A new migration |
| A `.js` file because "it was quicker" | TypeScript; CI will reject it anyway |
| Using production keys "just to test" | Development accounts and test modes only (hard rule 10) |
| Typing or generating kitab text, hadith or Quran text for seed or tests | Academic team's file or `TODO(academic)` |
| Fixing a bug in someone else's module silently | Open the PR and request the owner's review, or file an issue |
| Building what the app needs without asking seat D | Agree the contract at the Thursday sync |

## 18. When you are stuck

1. Read the module's `README.md` and the related doc in this folder.
2. Search the issues and merged PRs for the same problem.
3. Ask the module's **owner**, then its **backup**, in the team channel (not in private, so the answer helps the next person).
4. Still stuck after an evening: bring it to seat A.
5. A question about how the product should behave goes to the project lead; a question about academic content goes to the academic team. Developers do not guess either.
6. A big technical choice becomes an ADR (`write-adr` skill) and is decided at the Thursday sync.

## 19. Working with AI coding agents

The repository is set up for Claude Code and similar tools ([10](10-ai-agent-setup.md)): `AGENTS.md` holds the hard rules (Claude Code reads it through `CLAUDE.md`), and `.agents/skills/` holds step-by-step skills.

| Task | Skill |
|---|---|
| Start a new module with the right files | `new-module` |
| Change the schema safely | `db-migration` |
| Add or change UI text | `i18n-strings` |
| Record a decision | `write-adr` |
| Turn an academic PDF or sheet into seed CSV | `curriculum-import` |
| Pass a module to a new owner, whenever that happens | `handover-notes` |
| Design a screen that does not look generic | `frontend-design` |
| Drive the web app in a browser to test a journey | `webapp-testing` |

- An agent's code is **your** code: you read every line, you run the tests, your name is on the PR.
- Give the agent one module at a time. An agent that edits three modules breaks the same rules a person would.
- Never paste secrets, `.env` contents or real student data into a prompt.
- Agents must not write religious content. If a task needs it, the output is a `TODO(academic)` placeholder.
