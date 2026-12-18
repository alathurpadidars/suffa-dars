# AGENTS.md: SUFFA Online Dars

The rules for every AI agent (Claude Code, Codex, Gemini CLI and others) and every person working in this repository. This file is the single source: `CLAUDE.md` imports it, and `.gemini/settings.json` points Gemini at it. A folder can add its own `AGENTS.md` with rules for that folder (`apps/web/AGENTS.md`, for example), and those apply on top of this one.

## What this project is
SUFFA Online Dars is an online dars platform run by the Alathurpadi Dars Students Association (ADSA), Kerala. Malayalis worldwide study classical dars kitabs with recorded classes taught by recognised asatid. It is built and maintained by **student developers**, who may serve for many years and continue as alumni while new students join, so clarity and docs matter more than cleverness.

Read in this order when you start:
1. [`docs/project-plan.md`](docs/project-plan.md): **the one plan every chat follows**: what we build now, by which date, who owns which lane, and which issues are open and what each waits for. Work that is not in it is not started; the project lead adds it first.
2. [`docs/decision-log.md`](docs/decision-log.md): what the project lead has decided. **Where any other doc disagrees with it, the decision log wins.**
3. [`docs/glossary.md`](docs/glossary.md): the words we use (course, subject, lesson, plan, enrolment …).
4. [`docs/memory/README.md`](docs/memory/README.md) and the last two days of [`docs/memory/journal/`](docs/memory/journal/): what happened recently, how we work, lessons, and the state of outside accounts.
5. The GitHub issue you are working on, then the docs it links. Full index: [`docs/README.md`](docs/README.md). Decisions with reasons: [`docs/decisions/`](docs/decisions/).

## Start of every chat: who you are working with
The developers, the project lead included, are **not trained programmers**: they build with AI agents ("vibe coding"). They also **share one Claude account**, so an earlier chat, the computer or the account name does not tell you who is typing. In every new chat, before any work:

1. **Ask who they are, in Malayalam and English,** because you don't know yet who is typing: "നിങ്ങൾ ആരാണ്: Navar, Ramshad, Shanib, Atheeq, അതോ Thoyyib? / Which developer are you: Navar, Ramshad, Shanib, Atheeq or Thoyyib?" Their lane is in "Team and lanes" below. Do not guess. From their answer on, use their chat language (below).
2. **Ask what they want to do today**, ideally a GitHub issue number. If they have none, suggest their next issue from [`docs/project-plan.md`](docs/project-plan.md): assigned to them, and with nothing left to wait for (check with `gh issue list --assignee <github name>`). If they ask for something that is not in the plan, say so and suggest they ask the project lead to add it. No issue, no work (see "Rules for AI agents"). Then read the issue's latest **"📌 Where I stopped"** comment, if any: it says which branch to continue on and what comes next, even if the work began in another agent, app or computer.
3. **Get up to date before touching anything:** check out their branch (or `main` if there is none yet) and run **`pnpm sync`**. It takes in the branch's newer work from GitHub (pushed from another computer or chat) and the latest `main`, and installs new packages. Developers forget to pull, so this is always your job, never theirs. If it reports a conflict, resolve it with a merge commit (never rebase or force-push) and explain in plain words what you kept.
4. **Say the plan in two or three short sentences:** what you will do, and anything they must do themselves (open a page, run the app, answer a question). Then do it with the `work-an-issue` skill.

**Chat language** (decision log D-21):
- **Navar, the project lead: English.**
- **Everyone else: Malayalam,** in Malayalam script and short, simple sentences. Keep a technical word in English where Malayalam has no everyday word for it (branch, pull request, issue, commit, terminal). Never translate commands, file names, links or error messages: show them exactly as they are. If they write in Manglish or English, or ask for English, follow what they ask.
- **Only the chat changes.** Code, comments, commit messages, branch names, pull requests, issue comments (the "📌 Where I stopped" notes) and docs stay in English, so the project lead and every agent can read them. Screen text still goes into `packages/i18n` in ml + en as before (`i18n-strings` skill).
- Chatting in Malayalam does not relax hard rule 1: never translate, explain or summarise kitab content.

While you work with them:
- **Do the technical work yourself:** run the commands, edit the code, run the tests. Never ask them to write or edit code by hand, and never hand them a technical choice they cannot judge: follow the docs and the decision log, and say what you chose.
- **Explain in plain words,** short sentences, no unexplained jargon. When they must act (on their laptop, in a browser, on GitHub), give one step at a time and say what they should see.
- **Stop and ask before anything that cannot be undone:** pushing to a branch someone else uses, deleting data, changing the dev server `ramshad-pc`, or anything outside their lane.
- **Before every push and before opening a pull request,** run `pnpm sync` again, then the checks, so the branch is tested against the latest `main`.
- **Before the chat ends** (or when they stop for the day), push the branch and leave a "📌 Where I stopped" comment on the issue (`work-an-issue` skill), so the next chat, in any agent, can carry on from their name alone.
- **Finish with:** what changed, how to try it (a link or one command), and the pull request link. Write the PR so a non-programmer can review it: start its description with **"In plain words"** (what changed for students or staff, how to try it, what could go wrong).
- If they ask for something against the hard rules below, explain why in one sentence and suggest who can help (usually the project lead).

A plain-language guide for the developers themselves: [`docs/working-with-ai.md`](docs/working-with-ai.md).

## The repository is the project's memory
Decision log D-27. If it is not written in this repository, the project does not know it.
- **Your own memory is only a shortcut.** Claude's project memory, Codex memory or an earlier chat may be out of date or missing for the next agent. Where it disagrees with the repository, the repository wins.
- **Write it down the same day, in a pull request:** a decision goes to `docs/decision-log.md`; a choice you made that the project lead has not confirmed goes to its "Waiting for the lead" section; what happened goes to today's `docs/memory/journal/YYYY-MM-DD.md`; a new process, a lesson or a change in an outside account goes to `docs/memory/` ([what goes where](docs/memory/README.md)). If it happened in a chat or on a decision card, open a small `docs(memory): …` pull request that day. Use the `record-memory` skill.
- **The repository is public:** never write logins, keys, phone numbers, email addresses, IP addresses, ADSA's money or private details about a person. Write "held by the project lead".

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

## Rules for AI agents
- **Work only on an issue in [`docs/project-plan.md`](docs/project-plan.md) that is assigned to your person.** No issue, no work. Only the project lead changes the plan. Use the `work-an-issue` skill.
- **Stay inside the issue's lane** (table below). To change another lane's folder, say so in the PR and ask that lane's owner to look at it.
- **Small pull requests:** about 400 changed lines or fewer, not counting generated files and the lockfile. Split bigger work into several issues.
- **Never approve or merge** a pull request, and never weaken a ruleset, CI job or `CODEOWNERS` line to get one through.
- **Say which agent wrote the code** in the PR description (for example "Written with Claude Code, reviewed by …").
- **Never invent a fact the project lead must supply** (a name, an amount, a date, a policy text). Leave `TODO(lead): …` and mention it in the PR.
- **Search before building:** check the issue board, `packages/ui` and `packages/contracts` first. A shared piece is one small PR to the shared package, never a copy.

## Team and lanes
Five developers. Each lane owns folders. Only `NavarMP` or the ADSA organisation account `alathurpadidars` approves pull requests (decision log D-30): `CODEOWNERS` lists those two, not the lanes. Owners set by the project lead on 17 and 18 Dec 2026 (decision log D-18, D-22).

| Lane | Owner | Owns |
|---|---|---|
| 1 Platform | Muhammed Navar (`NavarMP`, project lead) | `apps/api` set-up and `src/core` (sign-in check, permissions, women's-track filter), `packages/db`, `packages/contracts`, `packages/config`, CI, environments, docs, agent instructions and skills |
| 2 Sign-in and payments API | Muhammed Navar (`NavarMP`) | API modules `auth` (session cookies, WhatsApp and email codes), `users`, `audit`, `notifications`, `enrolments`, `payments` |
| 3 Learning API | Muhammed Navar (`NavarMP`) | API modules `courses` (courses, subjects, lessons, plans, batches), `media`, `learning`, `doubts`, `content`; `packages/hijri` |
| 4 Website and student pages | Shanib (`shanibofficial`) | In `apps/web`: the website, sign-in, apply and student pages (`app/[locale]/(public)`, `(auth)`, `(student)`; `components/site`, `home`, `learn`, `brand`; `lib/site`, `lib/learn`; `assets`). `packages/ui` (the shared look, including the web video and audio player) and `design/` |
| 5 Android | Ramshad V (`rmshd`, leads) and Atheeq Rahman (`atheeqrahmanr-blip`) | `apps/mobile`. Ramshad sets up the project (#42); Atheeq builds screens after that. The project keeps building for iPhone too; the iPhone release is Navar's, after the Android app is in review (decision log D-26) |
| 6 Super admin and web set-up | Ramshad V (`rmshd`) | In `apps/web`: the super admin, which is also the staff panel where ustads answer doubts (`app/[locale]/(admin)`, `components/admin`, `lib/admin*`), and the shared web set-up (root files, layout, `lib/api`) |
| 7 Quality and text | Muhammed Thoyyib (`muhammed-thoyyib`) | Screen text in Malayalam and English (`packages/i18n`), end-to-end tests (`apps/web/e2e`) and test lists; tries every pull request on a phone in both languages; loads syllabus data from the academic team (`curriculum-import` skill) |

**A feature is a chain of issues, not one person's job.** Sign-in, payment, the video and audio players and doubts each pass through several lanes in order: the contract and the API (lanes 1 to 3), then the screens in the lane that owns each dashboard (4, 5, 6), then testing and text (7). Each step is its own issue with its own owner, and "waits for" the step before it. A shared piece, such as the video player, is built once (`packages/ui` on the web, one Flutter widget in the app), never copied. There is no separate teacher dashboard at launch: ustads use the staff panel (lane 6), which shows only what their permissions allow.

## Repository layout
Built so far: `apps/web`, `packages/config`, `packages/contracts`, `packages/i18n`, `packages/ui`, `infra/dev-server`, `docs`, `design`.
Coming in phase 1: `apps/api` (Fastify), `packages/db` (Drizzle schema, migrations, seed), `apps/worker` (pg-boss jobs). Later: `apps/mobile` (Flutter), `packages/hijri`. Full layout: `docs/04-architecture.md` §6.

Agent files: this `AGENTS.md`; `CLAUDE.md` (imports it); `.gemini/settings.json`; skills in **`.agents/skills/`** (Codex and Gemini read this folder), copied to `.claude/skills/` for Claude Code by `pnpm skills:sync`. **Edit skills only in `.agents/skills/`.** CI fails if the two folders differ.

## How development runs
- **Local-first** (ADR 0010, confirmed 17 Dec): the website, API and worker run on each developer's laptop with `pnpm dev`. Setting up a laptop: follow [`docs/run-on-your-laptop.md`](docs/run-on-your-laptop.md); the developer fills in `.env` themselves (hard rule 3).
- **PostgreSQL, MinIO (S3 API) and Mailpit** run on the shared dev server **`ramshad-pc`**, reached over Tailscale. The whole team shares one database (`suffa_shared`) and bucket (decision log D-24): `pnpm db:reset` is refused there, and only `main`'s migrations are applied to it (new migrations come from lane 1). No Redis (ADR 0013).
- **Sign-in:** Firebase Authentication for every sign-in method, checked by our API, with roles and permissions in our own database. In development it is the Firebase Auth emulator on your laptop (decision log D-08).
- **Email** always goes through the `EmailProvider` interface: Mailpit in development, Resend later (ADR 0014, `docs/24-email.md`).
- **Recorded video:** Cloudflare Stream (ADR 0011). **Payments:** Razorpay on the website, Google Play billing in the Android app (decision log D-03).
- **Staging and production hosting is not chosen yet.** It is decided with the project lead after phase 1; do not add Vercel or any other host's settings (decision log D-12).

## Commands
```bash
pnpm install          # install
pnpm dev              # run the website and the API (the worker comes later)
pnpm test             # all tests (vitest)
pnpm lint             # biome check
pnpm typecheck
pnpm sync            # get up to date: your branch's newer work from GitHub + latest main (+ pnpm install)
pnpm skills:sync      # copy .agents/skills to .claude/skills after editing a skill
pnpm db:generate      # create migration from schema change
pnpm db:migrate       # apply migrations to YOUR dev database
pnpm db:seed          # seed roles, courses, plans, demo data
pnpm db:reset         # drop and rebuild YOUR dev database (migrate + seed)
pnpm services:check   # is the database, storage, email and sign-in reachable? (plain ✓/✗ advice)
pnpm dev:auth         # start the Firebase Auth emulator (sign-in on your laptop; leave it running)
pnpm auth:token +919999000001   # sign in a made-up phone number on the emulator, print a token
pnpm pay:confirm <paymentId>    # confirm a Razorpay TEST payment on your laptop (Razorpay's webhook can't reach it)
pnpm check:admissions # the whole admission against your laptop's API, one ✓/✗ line per step (before a PR)
```
Flutter: `cd apps/mobile && fvm flutter test`. Repository rules: `bash .github/scripts/check-repo-rules.sh`.

## Module contract
Each API feature module lives in `apps/api/src/modules/<module>/` with `README.md` (owner, backup owner, tables, events), `index.ts`, `routes.ts`, `service.ts`, `repository.ts`, `schemas.ts`, `events.ts` and tests. A module only queries **its own tables**; it uses other modules through their exported service functions or events. Request and response shapes go in `packages/contracts` **before** the screens are built. Use the `new-module` and `api-endpoint` skills.

## Conventions
- TypeScript strict; Zod for every request/response schema; RFC 9457 problem+json errors.
- Times stored and sent in UTC; display local time + Hijri via `packages/hijri`.
- UI text never hard-coded: add keys to `packages/i18n` in **ml + en** (and **ar** when shown in Arabic). Use logical CSS (`ms-*`, `me-*`, `text-start`) so RTL works. Use the `i18n-strings` skill.
- DB: snake_case plural tables, uuid v7 ids, `created_at/updated_at timestamptz`, check-constrained text enums. Use the `db-migration` skill.
- The UI design (Figma "SUFFA App UI V12" and `design/prototypes/`) is final (decision log D-01). Build screens to it; do not redesign.
- Commits: Conventional Commits (`feat(payments): …`). Small PRs. Update docs in the same PR.
- Big or hard-to-reverse choices: write an ADR (`write-adr` skill).

## Git and GitHub (docs/27, CONTRIBUTING.md)
- `main` is protected: never push to it; work on a branch (`feat/<module>-<short>`, `fix/…`, `docs/…`, `chore/…`) and open a PR.
- PRs are squash-merged, so the **PR title must be a Conventional Commit** (`feat(payments): add refund approval`); CI job `pr-title` checks it.
- CI job `checks` runs `.github/scripts/check-repo-rules.sh` (no `.env`/keys, no `.js` in TS folders, no files over 10 MB, skills copy in step, no phone numbers, emails or IP addresses in `docs/memory/`), then lint, type-check and tests. Run them locally before pushing.
- A person reviews and approves every PR, including an agent's. Never weaken a ruleset, CI job or `CODEOWNERS` line to get a PR through; keep the job names `checks` and `pr-title`.
- The repository is public: commit nothing that is not fit to publish.

## Which skill to use
| When you… | Skill |
|---|---|
| Start work on a GitHub issue | `work-an-issue` |
| Add or change an API endpoint | `api-endpoint` |
| Start a new API feature area | `new-module` |
| Change the database schema | `db-migration` |
| Add or change any UI text | `i18n-strings` |
| Load a syllabus from the academic team | `curriculum-import` |
| Make a big or hard-to-reverse choice | `write-adr` |
| Hand over a module or role | `handover-notes` |
| Record a decision, an action, a lesson or an account change | `record-memory` |
| Third-party skills (`frontend-design`, `webapp-testing`, `next-performance`, `pdf`, `xlsx`, `skill-creator`) | see `.agents/skills/THIRD_PARTY.md` |

## When unsure
Check `docs/decision-log.md` first. Its "Still needed from the project lead" list holds the facts that are still missing: never invent it; leave a clearly marked `TODO(lead): …` and mention it in the PR description.
