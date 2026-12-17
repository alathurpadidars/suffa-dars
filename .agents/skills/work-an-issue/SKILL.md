---
name: work-an-issue
description: Take one SUFFA GitHub issue to one small, reviewed pull request. Use whenever you start work on an issue from the board, whether you are a person or an AI agent.
---

# Work an issue

One issue, one owner, one small pull request. This keeps five developers and their agents from colliding (`AGENTS.md`, "Rules for AI agents").

## 0. Know who you are working with
The team shares one Claude account and most are not trained programmers (`AGENTS.md`, "Start of every chat"). If you have not asked yet in this chat, ask which developer you are working with and which issue. Do the technical work yourself and explain each step in plain words.

## 1. Check the issue is ready
- It is in [`docs/project-plan.md`](../../../docs/project-plan.md) and **assigned** to you (or to the person you are working for). If not, stop: no issue, no work. Only the project lead adds work to the plan.
- Every issue it **waits for** (the plan's "Waits for" column, or the issue's Needs line) is merged. If not, pick another issue, or say what it waits for.
- It is in **your lane** (`AGENTS.md`, "Team and lanes"). If it needs files in another lane, say so in the issue first.
- It has **acceptance criteria**, and for a screen a design reference (Figma V12 frame or a page in `design/prototypes/`), and for an endpoint a contract or a description of one. If something is missing, ask in the issue. Do not guess a fact the project lead must supply: leave `TODO(lead): …`.

## 2. Read before you write
1. `docs/decision-log.md`: it wins over any older doc.
2. `docs/glossary.md`: use its words (course, subject, lesson, plan, enrolment) in names, contracts and UI.
3. The docs and code the issue links, the module's `README.md`, and the contract in `packages/contracts`.
4. Search `packages/ui`, `packages/contracts` and open pull requests for something that already does this.

## 3. Branch
From the latest `main`: `feat/<module>-<short>`, `fix/<module>-<short>`, `docs/<short>` or `chore/<short>`.

## 4. Plan the change
- List the files you will touch. Stay inside the issue's scope.
- Aim for **about 400 changed lines or fewer** (generated files and the lockfile do not count). If it will be bigger, split it into smaller issues and say so in the issue before coding.
- API work: contract first (`api-endpoint` skill). New feature area: `new-module`. Schema change: `db-migration`. UI text: `i18n-strings`.

## 5. Build it
- Tests for the happy path **and** the forbidden cases: signed out, wrong permission, other gender track, other batch.
- Strings in Malayalam and English. Logical CSS (`ms-*`, `me-*`, `text-start`).
- No religious content (`TODO(academic): …`), no secrets, no real personal data, money in paise.

## 6. Check locally
```bash
pnpm lint && pnpm typecheck && pnpm test
bash .github/scripts/check-repo-rules.sh
```
Changed a skill? Edit it in `.agents/skills/`, then `pnpm skills:sync`.

## 7. Open the pull request
- **Title:** a Conventional Commit, for example `feat(enrolments): add plan choice`. It becomes the commit on `main`.
- **Description:** fill in `.github/pull_request_template.md`. Start with `Closes #<issue>`, then **In plain words**: what changes for students or staff, how to try it, what could go wrong. The reviewer may not read code. Add screenshots for UI (phone and desktop, Malayalam and English). List every `TODO(lead)` and `TODO(academic)` you left.
- **Say who wrote it:** for example "Written with Claude Code; checked by <name>".
- Review is requested from the folder's owner automatically (`CODEOWNERS`).

## 8. After review
Answer every comment, push fixes as new commits, and re-request review. Keep the branch up to date with `main` by merging `main` into it.

## Never
- Approve or merge a pull request, yours or anyone's (an agent never does).
- Weaken CI, a ruleset or `CODEOWNERS` to get a PR through.
- Work on an issue that is not assigned, or mix two issues in one PR.
