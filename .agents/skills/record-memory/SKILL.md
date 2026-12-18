---
name: record-memory
description: Write what the SUFFA project learned today into the repository (decision log, journal, lessons, processes, accounts). Use when the project lead decides something, at the end of every chat or pull request, and whenever something went wrong or an outside account changed.
---

# Record memory

The repository is the project's memory (decision log D-27, `docs/memory/README.md`). Your own memory, whichever agent you are, is only a shortcut: the next agent may be Codex, Gemini or another Claude account and sees only the repository. So whatever this chat decided, did or learned is written here **today**.

## 1. When
- The project lead decided something: in a chat, on a decision card, in a pull request or issue comment.
- You made a choice the project lead has not confirmed, so you could carry on.
- A pull request merged, or work stopped for the day.
- Something went wrong and you found how to avoid it.
- An outside account changed (Razorpay, Firebase, Resend, Cloudflare, Play Console, Apple, Tailscale, GitHub settings, the dev server).
- A way of working changed.

## 2. Where (one home for each fact)

| What | Where | How |
|---|---|---|
| A decision by the project lead | `docs/decision-log.md`, the table | Next D- number. What was decided, in plain words; where it was said ("in the project chat", "on a decision card", "in PR 80"); quote the lead's words for anything short or surprising; which docs it replaces. Big technical choice: also an ADR (`write-adr`) |
| A choice of yours, not confirmed | `docs/decision-log.md`, "Waiting for the lead" | One row: the choice, the issue or PR, what was built |
| A fact only ADSA can supply | `docs/decision-log.md`, "Still needed from the project lead" | Leave `TODO(lead): …` in the code too |
| What happened | `docs/memory/journal/YYYY-MM-DD.md` (today, IST) | One line each, newest at the bottom: time (IST), who, what, link. Create the file if missing, with `# <day> <Mon> <year>` as its heading |
| A lesson | `docs/memory/lessons.md` | Date, what happened, *Rule:* what we do now |
| A process | Where it lives (`AGENTS.md`, a skill, a doc), and a line in `docs/memory/processes.md` if it is new | |
| An account or service | `docs/memory/accounts-and-services.md` | Update its row and "Last checked" |
| Work in progress on an issue | The issue's "📌 Where I stopped" comment (`work-an-issue`) | Not in the journal: the journal says only that work paused |

If a fact is already written somewhere, update that place; never write it twice.

## 3. Never write (the repository is public)
Passwords, keys, codes, tokens, `.env` contents; phone numbers, email addresses, home addresses, ID numbers; IP addresses or computer details; ADSA's bank details, balances, budgets; anything private about a person. Write "held by the project lead". CI fails if `docs/memory/` contains a phone number, email address or IP address.

## 4. How
- **With your pull request:** put the decision-log row, journal line and lesson in the same pull request as the work. Tick the template's memory box.
- **No pull request (a chat, a card):** branch `docs/memory-<YYYY-MM-DD>` from `main` (`pnpm sync` first), make the changes, open `docs(memory): <what>` the same day, and ask the project lead to review. Several facts from one day go in one pull request.
- **Two people wrote the same journal day:** when merging, keep both sets of lines, in time order.
- **A *reading*:** if you had to interpret a short answer, write *reading:* before your interpretation, so it can be corrected.

## 5. Check
- `bash .github/scripts/check-repo-rules.sh` passes.
- A new agent reading only the repository could answer: what was decided today, what is waiting for the lead, and what to do next.
