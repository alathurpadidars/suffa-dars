# CLAUDE.md — SUFFA Online Dars

Guidance for Claude Code and other AI agents working in this repository. Humans: this is also the shortest summary of how we work.

## What this project is
SUFFA Online Dars is an online dars platform run by the Alathurpadi Dars Students Association (ADSA), Kerala. Malayalis worldwide study classical dars kitabs (Fiqh, Tasawwuf, Tahseen al-Qira'ah, …) with recorded and live classes taught by recognised asatid. It is built and maintained by **student developers**, who may serve for many years and continue as alumni while new students join, so clarity and docs matter more than cleverness.

Full documentation: `docs/README.md`. Questions and their accepted defaults: `docs/00-open-questions.md`. Decisions: `docs/decisions/`.

## Hard rules
1. **Never write religious content.** Do not generate or "improve" fiqh rulings, hadith text or translations, Quran text, tafsir, Malayalam explanations of kitab content, or answers to students' doubts. Academic content comes only from approved asatid via the academic team. If a task needs such content, leave a clearly marked placeholder (`TODO(academic): …`) and say so.
2. **Quran text** is only ever copied from a verified source file provided by the academic team, never typed or generated.
3. **No secrets or real personal data.** Never read, print or commit `.env*` files, API keys, Razorpay/WhatsApp/Cloudflare/Firebase/Resend credentials, service-account JSON, or production data. Use seed data. (`.env.example` files with placeholder values are the only exception.)
4. **Money is integers in paise** (`amount_minor`). Never use floats for money.
5. **Payment and video status come from verified webhooks**, never from the browser.
6. **Gender-track privacy:** women's-track data is visible only to permitted staff; always filter by permission and track in repositories, and add a test.
7. **Check permissions, not role names:** `can(user, 'doubt.answer', scope)`.
8. **Business logic lives in the API** (`apps/api`), not in Next.js or Flutter.
9. **TypeScript only.** No `.js`/`.jsx` source files in `apps/web`, `apps/api`, `apps/worker` or `packages` (`strict` on, `allowJs` off).
10. **Development never touches production.** Local code uses the dev server, the development Cloudflare account, the Firebase Auth emulator (later the `suffa-dev` Firebase project) and Razorpay test keys.

## Repository layout (planned — see docs/04-architecture.md §6)
- `apps/web` Next.js (App Router) · `apps/api` Fastify · `apps/worker` jobs · `apps/mobile` Flutter
- `packages/db` Drizzle schema + migrations + seed · `packages/contracts` Zod schemas/OpenAPI · `packages/ui` · `packages/i18n` · `packages/hijri`
- `docs/` documentation · `.claude/skills/` project skills · `infra/dev-server` shared development database and storage

## How development runs (ADR 0010)
Local-first: web, API and worker run on the developer's machine (`pnpm dev`). PostgreSQL and MinIO (S3 API) run on the shared dev server `suffa-dev`, reached over Tailscale; each developer has their own database and bucket. No Redis (ADR 0013). Recorded video is Cloudflare Stream (ADR 0011); SMS OTP is Firebase Authentication, exchanged for our own session in the API (ADR 0012). Email goes to Mailpit on the dev server in development and through Resend in staging and production, always through the `EmailProvider` interface (ADR 0014, `docs/24-email.md`). Production is cloud-only.

## Module contract
Four developer seats own the modules; see `docs/22-modular-development-guide.md` before changing a module you do not own. Each API feature module lives in `apps/api/src/modules/<module>/` with `README.md` (owner, backup owner, tables, events), `index.ts`, `routes.ts`, `service.ts`, `repository.ts`, `schemas.ts`, `events.ts`, tests. A module only queries **its own tables**; it uses other modules through their exported service functions or events. Use the `new-module` skill.

## Commands (once scaffolded)
```bash
pnpm install          # install
pnpm dev              # run web + api + worker
pnpm test             # all tests (vitest)
pnpm lint             # biome check
pnpm typecheck
pnpm db:generate      # create migration from schema change
pnpm db:migrate       # apply migrations
pnpm db:seed          # seed roles, curriculum, demo data
pnpm db:reset         # drop and rebuild YOUR dev database (migrate + seed)
```
Flutter: `cd apps/mobile && fvm flutter test`.

## Conventions
- TypeScript strict; Zod for every request/response schema; RFC 9457 problem+json errors.
- Times stored and sent in UTC; display local time + Hijri via `packages/hijri`.
- UI text never hard-coded: add keys to `packages/i18n` in **ml + en** (and **ar** when shown in Arabic). Use logical CSS (`ms-*`, `me-*`, `text-start`) so RTL works. Use the `i18n-strings` skill.
- DB: snake_case plural tables, uuid v7 ids, `created_at/updated_at timestamptz`, check-constrained text enums. Use the `db-migration` skill.
- Commits: Conventional Commits (`feat(payments): …`). Small PRs. Update docs in the same PR.
- Big or hard-to-reverse choices: write an ADR (`write-adr` skill).

## Git and GitHub (docs/27, CONTRIBUTING.md)
- `main` is protected: never push to it; work on a branch (`feat/<module>-<short>`, `fix/…`, `docs/…`, `chore/…`) and open a PR.
- PRs are squash-merged, so the **PR title must be a Conventional Commit** (`feat(payments): add refund approval`); CI job `pr-title` checks it.
- CI job `checks` runs `.github/scripts/check-repo-rules.sh` (no `.env`/keys, no `.js` in TS folders, no files over 10 MB). Run it locally before pushing.
- A person reviews and approves every PR, including an agent's. Never weaken a ruleset, CI job or `CODEOWNERS` line to get a PR through; keep the job names `checks` and `pr-title`.
- The repository is public: commit nothing that is not fit to publish.

## When unsure
Check `docs/00-open-questions.md`. The defaults there were accepted on 11 Dec 2026, so the Default column is the decision. A row marked ⏳ still needs a fact from the project lead (a name, an amount, a document): never invent it; leave a clearly marked `TODO(lead): …` and mention it in the PR description.
