---
name: work-an-issue
description: Take one SUFFA GitHub issue to one small, reviewed pull request. Use whenever you start work on an issue from the board, whether you are a person or an AI agent.
---

# Work an issue

One issue, one owner, one small pull request. This keeps five developers and their agents from colliding (`AGENTS.md`, "Rules for AI agents").

## 0. Know who you are working with
The team shares one Claude account and most are not trained programmers (`AGENTS.md`, "Start of every chat"). If you have not asked yet in this chat, ask which developer you are working with and which issue. Do the technical work yourself and explain each step in plain words, in their chat language (`AGENTS.md`, "Chat language"): Malayalam for everyone except Navar, who gets English. Everything you write on GitHub (commits, pull requests, "Where I stopped" notes) stays in English.

## 1. Check the issue is ready
- It is in [`docs/project-plan.md`](../../../docs/project-plan.md) and **assigned** to you (or to the person you are working for). If not, stop: no issue, no work. Only the project lead adds work to the plan.
- Every issue it **waits for** (the plan's "Waits for" column, or the issue's Needs line) is merged. If not, pick another issue, or say what it waits for.
- It is in **your lane** (`AGENTS.md`, "Team and lanes"). If it needs files in another lane, say so in the issue first.
- It has **acceptance criteria**, and for a screen a design reference (Figma V12 frame or a page in `design/prototypes/`), and for an endpoint a contract or a description of one. If something is missing, ask in the issue. Do not guess a fact the project lead must supply: leave `TODO(lead): …`.

## 2. Read before you write
0. **The issue's latest "📌 Where I stopped" comment**, if it has one (`gh issue view <number> --comments`, or the issue page on GitHub). It names the branch and says what is done and what is next. Check out that branch and carry on from there instead of starting again. Work may have started in another chat, agent, app or computer.
1. `docs/decision-log.md`: it wins over any older doc.
2. `docs/glossary.md`: use its words (course, subject, lesson, plan, enrolment) in names, contracts and UI.
3. The docs and code the issue links, the module's `README.md`, and the contract in `packages/contracts`.
4. Search `packages/ui`, `packages/contracts` and open pull requests for something that already does this.

## 3. Branch, and get up to date
- A "Where I stopped" note names a branch: check it out and run `pnpm sync`.
- No branch yet: `git switch main`, `pnpm sync`, then `git switch -c <branch>`: `feat/<module>-<short>`, `fix/<module>-<short>`, `docs/<short>` or `chore/<short>`.

`pnpm sync` (`scripts/sync.mts`) takes in the branch's newer commits from GitHub (work pushed from another computer or chat), merges the latest `main`, and runs `pnpm install` when packages changed. It says when `pnpm db:migrate` is needed. It stops, changing nothing, if there are uncommitted changes: commit them first. Never ask the developer to pull; this is your job.

## 4. Plan the change
- List the files you will touch. Stay inside the issue's scope.
- Aim for **about 400 changed lines or fewer** (generated files and the lockfile do not count). If it will be bigger, split it into smaller issues and say so in the issue before coding.
- API work: contract first (`api-endpoint` skill). New feature area: `new-module`. Schema change: `db-migration`. UI text: `i18n-strings`.

## 5. Build it
- Tests for the happy path **and** the forbidden cases: signed out, wrong permission, other gender track, other batch.
- Strings in Malayalam and English. Logical CSS (`ms-*`, `me-*`, `text-start`).
- No religious content (`TODO(academic): …`), no secrets, no real personal data, money in paise.

## 6. Check locally
Run `pnpm sync` first, so you test against the latest `main`. Then:
```bash
pnpm lint && pnpm typecheck && pnpm test
bash .github/scripts/check-repo-rules.sh
```
Changed the API, the database or the website's admission pages? With the API and the sign-in emulator running on the laptop (`pnpm dev`, `pnpm dev:auth`), also run `pnpm check:admissions`: it walks a made-up student through the whole admission in about a minute. Put its last line in the pull request. A ✗ line says what to fix.

Changed a skill? Edit it in `.agents/skills/`, then `pnpm skills:sync`.

## 7. Open the pull request
- **Title:** a Conventional Commit, for example `feat(enrolments): add plan choice`. It becomes the commit on `main`.
- **Description:** fill in `.github/pull_request_template.md`. Start with `Closes #<issue>`, then **In plain words**: what changes for students or staff, how to try it, what could go wrong. The reviewer may not read code. Add screenshots for UI (phone and desktop, Malayalam and English). List every `TODO(lead)` and `TODO(academic)` you left.
- **Say who wrote it:** for example "Written with Claude Code; checked by <name>".
- Review is requested from `NavarMP` and `alathurpadidars` automatically (`CODEOWNERS`); only their approval counts (D-30). If the PR touches another lane's folders, also ask that lane's owner to look.

## 8. Write down what you learned
In the same pull request, use the `record-memory` skill: a line in today's `docs/memory/journal/YYYY-MM-DD.md`, every decision the project lead made in this chat in `docs/decision-log.md`, every choice of yours he has not confirmed under "Waiting for the lead", and any lesson or account change in `docs/memory/`. The repository is the project's memory (D-27); your own memory is not.

## 9. After review
Answer every comment, push fixes as new commits, and re-request review. Before each push, run `pnpm sync` (it merges the latest `main`; never rebase).

## Whenever you stop: leave a "Where I stopped" note
Before the chat ends, when the developer says they are stopping, or when you are about to wait for someone, leave the work so that **any agent, in any app or computer, can carry on from the developer's name alone**:
1. Commit what you have, even if it is unfinished (for example `wip(enrolments): plan choice form`), run `pnpm sync`, and **push the branch**. Files live on the branch, never only on one computer. Run the checks first if you can; say in the note if they fail.
2. Post **one comment on the issue** (`gh issue comment <number> --body-file <file>`, or ask the developer to paste it on the issue page if you cannot reach GitHub):

```markdown
📌 Where I stopped (<developer's name>, <date and time, IST>)
- Branch: `<branch>` · Pull request: <link, or "not opened yet">
- Done: <what works now, in plain words>
- Next: <the next one to three steps>
- Waiting for: <a person, an answer or another issue, or "nothing">
- Checks: <passing, or what fails>
```

Also add a line to today's journal and any decision of the day (`record-memory` skill), in the branch you push. Write a new comment each time; the latest one counts. Never put secrets, passwords, codes or personal data in a note: the repository and its issues are public. Notes need no clean-up: they close with the issue.

## Never
- Approve or merge a pull request, yours or anyone's (an agent never does).
- Weaken CI, a ruleset or `CODEOWNERS` to get a PR through.
- Work on an issue that is not assigned, or mix two issues in one PR.
