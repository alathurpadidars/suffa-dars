# packages/db: the SUFFA database

Drizzle ORM on PostgreSQL: the schema, the migrations, the seed data and the development-only commands. Conventions: [docs/06-database.md](../../docs/06-database.md). Changing the schema: the `db-migration` skill.

**Owner:** lane 1, Platform (Muhammed Navar). Each table belongs to one API module (the comment at the top of each schema file); a module queries only its own tables.

## Your database

The whole team shares one database, `suffa_shared`, on the dev server `ramshad-pc`, reached over Tailscale ([decision log](../../docs/decision-log.md) D-24). Put the lines from the dev server's `shared.env` (`DATABASE_URL` …) in the `.env` at the root of your checkout (see `.env.example`). Then, from the root:

```bash
pnpm db:migrate    # apply new migrations to your database
pnpm db:seed       # roles, permissions, courses and plans, the demo staff and the demo students
pnpm db:reset      # empty a database of your own, then migrate and seed it (refused on suffa_shared)
pnpm db:generate --name <what_changed>   # after you change src/schema (no database needed)
```

**Development never touches production** (AGENTS.md rule 10): every command first checks that `DATABASE_URL` points at the dev server or this computer, and refuses anything else (`src/guard.ts`). `db:reset` also refuses `suffa_shared`, which everyone uses.

## Folders

| Path                          | What                                                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `src/schema/`                 | The tables, one file per module. Personal-data columns are marked `// PII`                                                            |
| `migrations/`                 | SQL written by `drizzle-kit generate`. Read it in review; never edit one after merge                                                  |
| `src/seed/roles.ts`           | Every permission and the system roles, from the matrix in [docs/02](../../docs/02-users-and-roles.md) §3                              |
| `src/seed/demo-users.ts`      | Made-up people for development and tests (`.test` addresses), never production                                                        |
| `src/seed/demo-admissions.ts` | Made-up students at every step of the admission, for `pnpm db:seed` only (not in tests)                                               |
| `src/seed/courses.ts`         | The four courses, their subjects, plans (fees in paise) and the first batches ([decision log](../../docs/decision-log.md) D-02, D-04) |
| `src/seed/curriculum.ts`      | Reads the lesson lists in [`docs/academics/data`](../../docs/academics/data) and checks them                                          |
| `src/client.ts`               | `createDatabase(url)`: the connection pool and the `Db` type every module uses                                                        |
| `src/orm.ts`                  | Drizzle's query helpers (`eq`, `and`, `sql` …), exported as `@suffa/db/orm` so every app uses this package's one copy of drizzle-orm  |
| `src/testing.ts`              | `createTestDatabase()`: an in-memory PostgreSQL (PGlite) with every migration, for tests                                              |
| `src/guard.ts`                | The development-only check                                                                                                            |
| `src/cli/`                    | The `db:*` commands                                                                                                                   |

## Tables so far

| Table                                      | Module        | What                                                                                                                                   |
| ------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                                    | users         | One person, linked to their Firebase user, with the sign-up details. `track` is computed from `gender`                                 |
| `roles`, `permissions`, `role_permissions` | users         | What each role may do. Code checks permissions, never role names                                                                       |
| `user_roles`                               | users         | A role given to a person, everywhere or for one course, batch or subject                                                               |
| `consents`                                 | users         | Each agreement to a policy version, with when and from which internet address. Never changed                                           |
| `audit_logs`                               | audit         | Staff actions and reads of women's-track personal data, with the student's track so staff without the permission never see those lines |
| `email_codes`                              | auth          | Sign-in codes sent by email: a salted hash (never the code), when it ends, wrong tries. Rows older than a day are removed              |
| `courses`                                  | courses       | What a student joins: the Men's and Women's courses (paid) and Tahseen al-Qira'ah and Qasas al-Nabiyyin (free)                         |
| `subjects`, `course_subjects`              | courses       | One kitab taught as a series of lessons, and which course teaches it in which year. A subject is shared by both paid courses           |
| `lessons`                                  | courses       | The numbered lessons of a subject, with titles copied from the academic team's lists                                                   |
| `plans`                                    | courses       | How often a student pays: 3, 6 or 12 months, in paise. A price change retires the old plan and adds a new one                          |
| `batches`                                  | courses       | One intake of a paid course, e.g. `men-1448`, with its first class day                                                                 |
| `enrolments`, `enrolment_subjects`         | enrolments    | A student's place in a batch of a paid course, with the plan and the chosen subjects. Keeps the course's track for staff filters       |
| `payments`                                 | payments      | One payment for an enrolment: amount in paise, provider, status. Paid only by a verified webhook, with a receipt number                |
| `payment_events`, `receipt_counters`       | payments      | Provider notifications already acted on (by event id, no payload), and the last receipt number of each year                            |
| `email_deliveries`                         | notifications | One row per receipt or welcome email, so each goes out once; its status (sent, failed, no address)                                     |

**The seed and staff edits:** the seed adds courses, plans and lessons that are missing and never changes ones already there, because staff will edit them in the super admin dashboard. `pnpm db:reset` starts your database again from the seed.

## Demo people

`pnpm db:seed` adds made-up people, so every screen has something to show. Their numbers (+91 00000 …) and `.test` addresses cannot belong to anyone. To use the API as one of them, start the sign-in emulator (`pnpm dev:auth`) and run `pnpm auth:token <number>`.

| Number          | Who                                                          |
| --------------- | ------------------------------------------------------------ |
| `+910000000101` | Demo Student (men), no enrolment                             |
| `+910000000102` | Demo Student (women), no enrolment                           |
| `+910000000103` | Demo Ustad (teacher)                                         |
| `+910000000104` | Demo Support: men's track only                               |
| `+910000000105` | Demo Support (women's track): also sees women's track        |
| `+910000000106` | Demo Finance: payments, men's track only                     |
| `+910000000107` | Demo Admin: men's track only                                 |
| `+910000000108` | Demo Super Admin: everything                                 |
| `+910000000201` | Demo student 01: form filled in, not enrolled                |
| `+910000000202` | Demo student 02: enrolled, 3 months, payment waiting         |
| `+910000000203` | Demo student 03: paid, 6 months                              |
| `+910000000204` | Demo student 04: enrolled by hand (bank transfer), 12 months |
| `+910000000205` | Demo student 05 (women): 3 months, payment failed            |
| `+910000000206` | Demo student 06 (women): paid, 12 months                     |
| `+910000000207` | Demo student 07 (women): scholarship, 6 months               |
| `+910000000208` | Demo student 08: signed in only, form not filled in          |

Demo receipts are numbered `SUFFA-DEMO-NN`, never a real receipt number. The seed adds a demo student only when it is missing, so what someone did with them stays, and running it again changes nothing. Students 05 to 07 are on the women's track: staff without `women_track.view` never see them.

**Roles to check:** the permissions of each role follow docs/02 §3. Nobody but the super admin can see women's-track data by default; give the extra role `women_track_access` to the few staff who need it.

## Tests

`pnpm --filter @suffa/db test` runs against PGlite, so it needs no dev server or network.
