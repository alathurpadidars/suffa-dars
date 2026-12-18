# 22 · Module guide

**How one SUFFA module is built:** its files, what it may import, how it talks to other modules, its contract, its tables, the shared packages, its tests, its feature flag and its README. Who owns which module is in [`AGENTS.md`](../AGENTS.md#team-and-lanes) ("Team and lanes"); what to build now is in the [project plan](project-plan.md); how to take one issue to a pull request is the `work-an-issue` skill.

## 1. Anatomy of a module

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

## 2. What may import what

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

## 3. How modules talk to each other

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

## 4. Contract first: how four people work in parallel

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

## 5. Database: your tables, your database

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

## 6. Shared packages without collisions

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

## 7. Tests every module must have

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

## 8. Feature flags and unfinished work

- Every module has a flag `<module>.enabled`. The plugin registers nothing when the flag is off, and the web menu hides the module's pages.
- Flags default **on in development**, and **off in production** until the owner and seat A switch them on.
- Smaller switches inside a module are named `<module>.<feature>` (`payments.coupons`).
- A flag that has been on in production for two releases is removed, with its dead code.

Flags are what let you merge on Saturday even when the feature is half done.

## 9. Module README and "module done"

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
- [ ] All tests in [section 7](#7-tests-every-module-must-have) exist and pass
- [ ] Strings exist in ml and en; screens checked at 360 px and with large text
- [ ] README is true; events and permissions are listed
- [ ] The backup has merged at least one change in it
- [ ] Sentry shows no unexplained errors from it for a week
