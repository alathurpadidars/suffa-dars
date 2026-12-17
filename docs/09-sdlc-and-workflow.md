# 09 · CI, testing and releases

The checks every pull request must pass, how we test, where the code runs, how it is released, and how versions are numbered. How work is planned and assigned is in the [project plan](project-plan.md); branches, commits and pull requests are in [CONTRIBUTING.md](../CONTRIBUTING.md) and [27](27-github-repository-rules.md).

## 1. Code quality gates (CI)

`.github/workflows/ci.yml` runs on every PR. Today (before the monorepo exists) it runs the repository-rules script and the PR-title check ([27 §4](27-github-repository-rules.md#4-ci-and-other-files-in-github)); the install, lint, type-check and test steps switch on by themselves once `pnpm-lock.yaml` exists. The full target, with Turborepo caching and path filters:

| Step | Tool | Blocks merge |
|---|---|---|
| Install | pnpm (frozen lockfile) | ✅ |
| Lint & format | Biome | ✅ |
| Type-check | `tsc --noEmit` per package (strict) | ✅ |
| TypeScript only | Script fails if a `.js` / `.jsx` source file exists under `apps/web`, `apps/api`, `apps/worker` or `packages` (tool config files that must be `.mjs` are allowed) | ✅ |
| Unit tests | Vitest | ✅ |
| API tests | Vitest + Fastify `inject` against Postgres service container | ✅ |
| Migrations | Apply all migrations to a fresh DB; check `drizzle-kit check` | ✅ |
| Build | `turbo build` | ✅ |
| E2E smoke | Playwright against the app started inside CI with a throwaway PostgreSQL (sign-in with test OTP, enrol, open a lesson) | ✅ for `main` |
| Flutter | `flutter analyze`, `flutter test` (only when `apps/mobile` changes) | ✅ |
| Security | Dependabot, CodeQL (free for public repos; for private repos check plan), `pnpm audit` | ⚠️ warn |
| Bundle size | Next.js bundle report | ⚠️ warn |

## 2. Testing strategy

| Level | What | Target |
|---|---|---|
| Unit | Services: pricing, Hijri scheduling, permissions, gender rules, OTP throttling | Critical logic ≥ 80% covered |
| Integration | API routes with real Postgres (test DB); Razorpay, Cloudflare Stream, Firebase and WhatsApp mocked | Every route has happy + forbidden + invalid tests |
| Contract | OpenAPI snapshot; generated Dart client compiles | On every API change |
| E2E | 5–10 critical journeys in Playwright | Run in CI on `main`; nightly on staging once it exists |
| Manual UAT | Teachers and 5–10 real students on staging (before staging exists: the shared demo, opened for the session with Tailscale Funnel) | Before each phase release |
| **Usability panel** | 10 real people across ages and backgrounds do 5 tasks without help ([11 §11.5](11-ui-ux.md#115-usability-testing-panel)) | Before each phase release; 2+ failures on a task block release |
| Accessibility | axe checks in Playwright; manual large-text check | Key pages |
| Load | k6 script: 500 concurrent students opening lessons at class time | Before launch |

**Critical journeys (must never break):** sign in with WhatsApp OTP · sign in with SMS OTP · apply and pay · webhook activates enrolment · watch a lesson and resume · open notes PDF · teacher answers a doubt · admin uploads a lesson.

## 3. Environments and releases

| Env | Where | Trigger | Data | Who uses it |
|---|---|---|---|---|
| Local | Developer's machine + own database on the dev server | `pnpm dev` | Seed data | Developer |
| Pull request | GitHub Actions | Every PR | Throwaway database | CI, reviewer (reads diff + screenshots) |
| Shared demo | Dev server, `main` branch | Tech lead after the weekly merge | Seed data | Team, teachers and committee for demos |
| Staging (cloud, from ≈ 1 Jan 2027) | Vercel + Railway + Neon | Merge to `main` | Seed / anonymised | Team, teachers (UAT) |
| Production (cloud) | Vercel + Railway + Neon + S3 | Tag `vYYYY.MM.N` + manual approval in GitHub Actions | Real | Everyone |

There are **no preview deployments per pull request** ([ADR 0010](decisions/0010-local-first-development.md)). A reviewer who needs to see a change runs the branch locally: `git switch <branch> && pnpm install && pnpm db:migrate && pnpm dev`.

**Release steps**

1. Tech lead checks the milestone and staging smoke tests.
2. Create tag `v2027.02.1` → GitHub Release with auto-generated notes.
3. Deploy job: run DB migrations → deploy API/worker → deploy web.
4. Post-deploy smoke test; watch Sentry for 30 minutes.
5. Announce in staff channel; update `CHANGELOG.md` summary in Malayalam for staff if user-visible.

**Rollback:** redeploy previous tag (web/API are stateless). For DB, we use expand/contract migrations so the previous version still works; never run destructive migrations in the same release as the code change.

**Release windows:** Friday evening or Saturday before 9:30 AM by default; not during live classes, not at Jumu'ah time, not during the last 10 nights of Ramadan except hot-fixes. No releases on weekday nights unless a developer can watch for 1 hour afterwards.

## 4. Versioning

- Apps: **calendar versioning** `vYYYY.MM.N` (easy to read for non-developers).
- Flutter app: store version `YYYY.MM.N+build`.
- API: URL version `/v1`; breaking changes create `/v2` endpoints alongside, old ones kept until the app versions using them are gone (force-update screen in app).
