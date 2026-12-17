# 09 · Software Development Life Cycle and Workflow

Designed for **volunteer student developers with irregular time** (classes, exams, Ramadan) and a **team that must stay easy to join**: people may serve for many years, and new students join along the way.

## 1. Lifecycle overview

```mermaid
flowchart LR
  I[Idea / request] --> T[Triage<br/>weekly]
  T --> S[Spec<br/>issue + acceptance criteria]
  S --> D[Design<br/>UI sketch, ADR if big]
  D --> B[Build<br/>branch + small PRs]
  B --> R[Review<br/>CI + 1 reviewer]
  R --> Q[QA locally<br/>+ shared demo / staging]
  Q --> RL[Release<br/>tag → production]
  RL --> M[Monitor<br/>errors, metrics, feedback]
  M --> I
```

| Stage | Who | Output |
|---|---|---|
| **Request** | Anyone (students, teachers, committee) | GitHub issue (template) or support ticket |
| **Triage** (weekly, 30 min) | Tech lead + academic rep | Labels, priority, phase, owner |
| **Spec** | Module owner | Issue with user story, acceptance criteria, screens |
| **Design** | Designer / module owner | Figma or Penpot link, or sketch; ADR for big decisions |
| **Build** | Developer | Branch, commits, tests, docs updated |
| **Review** | Another developer (module owner or backup) | Approved PR; CI green |
| **QA** | Developer + tester | Checked on the developer's machine and, after merge, on the shared demo (phone + desktop, Malayalam + English) |
| **Release** | Tech lead | Tag `vYYYY.MM.N`, release notes, deploy |
| **Monitor** | On-duty developer | Sentry, uptime, support tickets |

## 2. Planning rhythm

| Rhythm | When | What |
|---|---|---|
| **Cycle** | 2 weeks | Pick issues from the phase milestone; small enough to finish |
| **Weekly build block** | **Thursday noon → Saturday 9:30 AM** (apart from prayers, meals, rest) | Main development time; pair programming on hard parts in the computer lab |
| **Weekly sync** | **Thursday after Asr**, 30 min, at the lab | Demo last week's work, plan this block, triage |
| **Weekly release** | **Friday evening or Saturday early morning** (after the block, before classes resume) | Deploy what is ready; developers are still around to watch for problems |
| **Evenings** | Weekdays, short sessions | Reviews, small fixes, docs |
| **Monthly leave (3 days)** | Optional | Developers who wish can use it for a focused "build sprint"; never expected |
| **Async stand-up** | Daily, optional | One message in the team channel: done / next / blocked |
| **Retrospective** | End of each phase | What to keep/change; update these docs |
| **Exam / Ramadan mode** | During dars exams and last 10 nights of Ramadan | Only critical fixes; no feature releases |

The four-developer version of this rhythm (contract PRs on Thursday, integration hour on Friday night, merge window on Saturday morning) is in [22 §13](22-modular-development-guide.md#13-the-weekly-rhythm).

Tools: **GitHub Issues + Projects** (board columns: Backlog → Ready → In progress → In review → Done). 🟡 ([N3](00-open-questions.md#n-team-development-process-handover))

## 3. Issues

**Labels**

| Group | Labels |
|---|---|
| Type | `type:feature`, `type:bug`, `type:chore`, `type:docs`, `type:security` |
| Module | `mod:auth`, `mod:curriculum`, `mod:payments`, … (one per module) |
| App | `app:web`, `app:api`, `app:mobile`, `app:infra` |
| Priority | `P0-critical` (fix now), `P1-high`, `P2-normal`, `P3-low` |
| Effort | `size:S` (< 4 h), `size:M` (≤ 1 day), `size:L` (split it!) |
| Helpers | `good first issue`, `help wanted`, `needs-design`, `needs-decision`, `db-migration` |

Templates live in `.github/ISSUE_TEMPLATE/` (feature, bug, academic content request).

A **good issue** has: user story ("As a student abroad, I want … so that …"), acceptance criteria (checklist), screens or examples, and the module label.

## 4. Git workflow

**Trunk-based with short-lived branches.**

- `main` is always deployable. The tech lead updates the **shared demo** on the dev server from `main` after the weekly merge; once cloud staging exists (≈ 1 Jan 2027) `main` also deploys there automatically ([ADR 0010](decisions/0010-local-first-development.md)).
- Branch names: `feat/<module>-<short>`, `fix/<module>-<short>`, `docs/<short>`, `chore/<short>` — e.g. `feat/payments-refund-approval`.
- Keep PRs **small** (< 400 lines changed when possible). Unfinished features hide behind a **feature flag**.
- **Conventional Commits**: `feat(payments): add refund approval`, `fix(auth): retry WhatsApp OTP via SMS`.
- **Squash-merge only**; the PR title becomes the commit on `main`, so it must be a Conventional Commit (CI checks it). The branch is deleted automatically after merge.
- Never commit secrets, `.env`, `.DS_Store`, build output.

**Protection on `main`** (a GitHub ruleset, set up 16 Dec 2026, details in [27](27-github-repository-rules.md)): no direct pushes, no force-push or deletion, PR with 1 approving review (re-approval after new pushes, comments resolved), CI checks `checks` and `pr-title` must pass, linear history. Two reviewers for `db-migration`, `mod:payments`, `mod:auth`, `type:security` is a team rule that GitHub cannot enforce on our plan. The short version for developers is [CONTRIBUTING.md](../CONTRIBUTING.md).

## 5. Pull requests

PR template (`.github/pull_request_template.md`) asks for:

- What and why (link issue).
- Screenshots for UI changes (mobile + desktop, Malayalam + English).
- Tests added / updated.
- Docs updated (module README, these docs, ADR if needed).
- Migration notes and rollback plan if DB changed.
- Checklist: no secrets, i18n strings added, accessibility checked, permissions checked.

**Review guidelines (for reviewers):** correctness → security/permissions → data/migrations → readability → tests → docs. Be kind and specific; suggest, don't rewrite. Reviews within **48 hours**; if you can't, say so.

## 6. Code quality gates (CI)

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

## 7. Testing strategy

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

## 8. Environments and releases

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

## 9. Definition of Ready / Done

**Ready:** user story, acceptance criteria, module label, size ≤ M, designs (if UI), no open questions.

**Done:**
- [ ] Acceptance criteria met, tested locally on a phone-sized screen and desktop
- [ ] Tests written and passing in CI
- [ ] Malayalam + English strings added (Arabic where needed), RTL checked
- [ ] Permissions enforced in API and tested
- [ ] Docs updated (module README / docs / ADR)
- [ ] Feature flag set appropriately
- [ ] Reviewed and merged; issue closed with a note

## 10. Versioning

- Apps: **calendar versioning** `vYYYY.MM.N` (easy to read for non-developers).
- Flutter app: store version `YYYY.MM.N+build`.
- API: URL version `/v1`; breaking changes create `/v2` endpoints alongside, old ones kept until the app versions using them are gone (force-update screen in app).

## 11. Contribution by outside volunteers

Alumni and well-wishers can contribute ([N4](00-open-questions.md#n-team-development-process-handover)):

1. Sign a simple contributor agreement (code belongs to ADSA).
2. Get access to the repo (no production access).
3. Pick `help wanted` issues; PRs reviewed by a core maintainer.
