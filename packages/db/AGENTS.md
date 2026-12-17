# packages/db: rules for agents

Read the root `AGENTS.md` first. This folder adds:

- **Owner:** lane 1. A feature issue may add or change the tables of its own module (one schema file), never another module's.
- **Migrations:** change `src/schema/<module>.ts`, then `pnpm db:generate --name <what_changed>`. Never write or edit SQL in `migrations/` by hand, never edit a merged migration, and add one migration per PR. Use the `db-migration` skill.
- **Conventions:** plural snake_case tables, `id()` and `timestamps()` from `src/schema/columns.ts`, text enums with a `check`, money as integer paise, `// PII` on personal-data columns.
- **Guard:** never bypass or widen `src/guard.ts` from a feature issue. Commands that write to a database call `assertDevDatabase()` first.
- **Seed:** permissions and roles live only in `src/seed/roles.ts`; demo people only in `src/seed/demo-users.ts`, made up, with `.test` addresses. No real names, numbers or emails.
- **Tests:** use `createTestDatabase()` from `@suffa/db/testing`; never a dev server database.
