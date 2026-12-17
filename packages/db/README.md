# packages/db: the SUFFA database

Drizzle ORM on PostgreSQL: the schema, the migrations, the seed data and the development-only commands. Conventions: [docs/06-database.md](../../docs/06-database.md). Changing the schema: the `db-migration` skill.

**Owner:** lane 1, Platform (Muhammed Navar). Each table belongs to one API module (the comment at the top of each schema file); a module queries only its own tables.

## Your database

Each developer has their own database on the dev server `ramshad-pc`, reached over Tailscale. Put the lines the dev server made for you (`DATABASE_URL` …) in the `.env` at the root of your checkout (see `.env.example`). Then, from the root:

```bash
pnpm db:migrate    # apply new migrations to your database
pnpm db:seed       # roles, permissions and the made-up demo users
pnpm db:reset      # empty your database, then migrate and seed it
pnpm db:generate --name <what_changed>   # after you change src/schema (no database needed)
```

**Development never touches production** (AGENTS.md rule 10): every command first checks that `DATABASE_URL` points at the dev server or this computer, and refuses anything else (`src/guard.ts`). `db:reset` also refuses `suffa_shared`, which everyone uses.

## Folders

| Path                     | What                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `src/schema/`            | The tables, one file per module. Personal-data columns are marked `// PII`                               |
| `migrations/`            | SQL written by `drizzle-kit generate`. Read it in review; never edit one after merge                     |
| `src/seed/roles.ts`      | Every permission and the system roles, from the matrix in [docs/02](../../docs/02-users-and-roles.md) §3 |
| `src/seed/demo-users.ts` | Made-up people for development and tests (`.test` addresses), never production                           |
| `src/client.ts`          | `createDatabase(url)`: the connection pool and the `Db` type every module uses                           |
| `src/testing.ts`         | `createTestDatabase()`: an in-memory PostgreSQL (PGlite) with every migration, for tests                 |
| `src/guard.ts`           | The development-only check                                                                               |
| `src/cli/`               | The `db:*` commands                                                                                      |

## Tables so far

| Table                                      | Module | What                                                                         |
| ------------------------------------------ | ------ | ---------------------------------------------------------------------------- |
| `users`                                    | users  | One person, linked to their Firebase user. `track` is computed from `gender` |
| `roles`, `permissions`, `role_permissions` | users  | What each role may do. Code checks permissions, never role names             |
| `user_roles`                               | users  | A role given to a person, everywhere or for one course, batch or subject     |
| `audit_logs`                               | audit  | Staff actions and reads of women's-track personal data                       |

**Roles to check:** the permissions of each role follow docs/02 §3. Nobody but the super admin can see women's-track data by default; give the extra role `women_track_access` to the few staff who need it.

## Tests

`pnpm --filter @suffa/db test` runs against PGlite, so it needs no dev server or network.
