# Processes and workflow

How work is done on SUFFA, with a link to where each process is written in full. If a process changes, change it where it lives and add a journal line. A process with no other home is written at the bottom of this page.

## Index

| Process | Where it is written |
|---|---|
| Start of every chat: ask who is typing, ask for the issue, run `pnpm sync`, say the plan | [`AGENTS.md`](../../AGENTS.md), "Start of every chat"; [`../working-with-ai.md`](../working-with-ai.md) |
| Which language an agent chats in (Malayalam for all but the project lead) | `AGENTS.md`, "Chat language" (D-21) |
| No issue, no work; only the project lead adds work to the plan | [`../project-plan.md`](../project-plan.md) (D-19) |
| One issue to one small pull request | `work-an-issue` skill |
| Stopping for the day: push the branch, leave "📌 Where I stopped" on the issue | `work-an-issue` skill, "Whenever you stop" |
| Getting up to date (always the agent's job, never the developer's) | `pnpm sync` (`scripts/sync.mts`) |
| Lanes and owners | `AGENTS.md`, "Team and lanes" (D-22, D-23); who approves: D-30 |
| `main` protection, squash merges, required checks | [`../27-github-repository-rules.md`](../27-github-repository-rules.md) |
| Running everything on a laptop against the dev server | [`../run-on-your-laptop.md`](../run-on-your-laptop.md) |
| Shared dev database rules (no `db:reset`, migrations only from `main`) | Decision log D-24; [`infra/dev-server/README.md`](../../infra/dev-server/README.md) |
| Checking the whole admission before a pull request | `pnpm check:admissions` (`work-an-issue` skill, step 6) |
| API endpoints, modules, migrations, screen text | `api-endpoint`, `new-module`, `db-migration`, `i18n-strings` skills |
| Big or hard-to-reverse choices | `write-adr` skill |
| Handing a module or role to someone else | `handover-notes` skill; [`../20-handover-and-maintenance.md`](../20-handover-and-maintenance.md) |
| Loading a syllabus from the academic team | `curriculum-import` skill |
| Recording decisions, actions and lessons in this folder | `record-memory` skill; [`README.md`](README.md) |

## Processes with no other home

### Decision cards
When an agent needs the project lead to choose, it asks once, with two to four options and a recommendation. The answer is the lead's decision: the agent writes it in the decision log ("on a decision card", with the date) in a pull request the same day.

### Reviewing and merging
- Only `NavarMP` or the ADSA organisation account `alathurpadidars` approves (D-30); a PR is approved by the account that did not open it. Other developers may comment, but their approval does not count. A person clicks merge. An agent never approves or merges.
- Pull requests that build on each other are merged **bottom first, one at a time**: approve the next one only after the one below has merged and the next has been moved onto `main` (see [lessons](lessons.md)).
- After a merge, the agent merges the latest `main` into each open branch that needs it (never rebase), and asks for approval again if its push dismissed one.

### Work that needs outside accounts
An agent never types passwords or codes and never reads `.env` files. When an outside account (Razorpay, Firebase, Resend, Play Console, Apple, Cloudflare) needs a step, the agent gives the person one step at a time with a direct link, and writes the new state in [`accounts-and-services.md`](accounts-and-services.md).
