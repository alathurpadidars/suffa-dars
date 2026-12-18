# Project memory

**The repository is the project's memory.** If something is not written here, the project does not know it. Every AI agent (Claude, Codex, Gemini …) and every person reads it from here, on any account and any computer. An agent's own memory (Claude's project memory, Codex memory, an old chat) is only a shortcut: where it disagrees with the repository, the repository wins. Decided by the project lead on 18 Dec 2026 (decision log D-27, issue [#81](https://github.com/alathurpadidars/suffa-dars/issues/81)).

## Where each kind of memory goes

One home for each kind of fact, so nothing is written twice.

| Kind of memory | Home |
|---|---|
| Decisions: what the project lead decided, when, and why | [`../decision-log.md`](../decision-log.md), and an ADR in [`../decisions/`](../decisions/) for a big technical one |
| Choices an agent made that the project lead has not confirmed yet | [`../decision-log.md`](../decision-log.md), "Waiting for the lead" |
| Facts only ADSA can supply | [`../decision-log.md`](../decision-log.md), "Still needed from the project lead" |
| What we build now, who owns what, which issues are open | [`../project-plan.md`](../project-plan.md) |
| Work in progress on one issue | The issue's latest "📌 Where I stopped" comment (`work-an-issue` skill) |
| **What happened, day by day:** pull requests merged, cards answered, who asked for what | [`journal/`](journal/), one file per day |
| **Processes and workflow:** how a chat starts, how work is merged, handed over, released | [`processes.md`](processes.md) |
| **Lessons:** things that went wrong once, and how to avoid them | [`lessons.md`](lessons.md) |
| **Accounts and services:** which outside accounts exist, who holds them, what is still to do (never the logins) | [`accounts-and-services.md`](accounts-and-services.md) |
| Words we use | [`../glossary.md`](../glossary.md) |

## Reading it at the start of a chat

1. This page.
2. The last two days in [`journal/`](journal/), so you know what happened recently.
3. The decision log and the project plan, as `AGENTS.md` says.

## Writing it

- **Write it down the same day, in a pull request.** A decision, a new process, a lesson or a change in an account goes into the right file above, in the pull request that caused it. If it happened in a chat or on a decision card with no pull request, open a small `docs(memory): …` pull request that day. The `record-memory` skill says how.
- **Journal:** add lines to today's file, `journal/YYYY-MM-DD.md` (dates in IST). Create it if it is missing. Newest lines at the bottom. If two people wrote the same day, keep both lines when merging.
- **Say who and where:** "Navar on a decision card", "Navar in the project chat", "PR 80". Quote the project lead's own words when they decide something.
- **Mark readings:** if a short answer had to be interpreted, write *reading:* before your interpretation, as the decision log does.

## What never goes here

The repository is **public** (the project lead chose "public repo only, no private repo" on 18 Dec 2026). Never write:

- passwords, API keys, codes, tokens, or any part of a `.env` file;
- phone numbers, email addresses, home addresses or ID numbers of real people;
- IP addresses, or computer details beyond what `infra/dev-server` already says;
- ADSA's money: bank details, balances, budgets, salaries;
- private details about a person (health, family, personal reasons for leave).

Write "held by the project lead" instead. Those facts live in the password manager or with the project lead.
