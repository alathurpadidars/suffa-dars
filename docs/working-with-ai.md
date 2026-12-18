# Working with AI on SUFFA

**For every developer, including the project lead.** You do not need to know programming to help build SUFFA. The AI agent (Claude Code, Codex or Gemini) writes the code and runs the checks. You tell it what to do, try the result, and make sure it does what the issue asks. The agent's own rules are in [`AGENTS.md`](../AGENTS.md); this page is the human side.

## Once, before your first task

- Your laptop is set up to run SUFFA: follow [Run SUFFA on your laptop](run-on-your-laptop.md) once (under an hour).
- You are in the `alathurpadidars` organisation on GitHub, and the project lead has assigned you an issue.
- You know your **lane** (the part of the project you own): see "Team and lanes" in [`AGENTS.md`](../AGENTS.md#team-and-lanes).
- You have read [the project plan](project-plan.md): the dates, who owns what, and which issue is yours next. Every chat follows it. If you want to do something that is not in it, ask the project lead to add it first.

## Start every chat like this

We share one Claude account, so the agent cannot tell who you are. Copy this, fill it in, and send it as your first message:

> I am **[your name]**, lane **[your lane]**. I want to work on issue **#[number]**: [title]. Please explain each step in simple words.

You can write it in Malayalam too. **The agent answers in Malayalam** (the project lead gets English). Commands, file names and some technical words stay in English. Prefer English? Say "Reply in English" (or "English-il parayoo"). Code, pull requests and the notes on GitHub stay in English whatever you choose.

No issue yet? Send: "I am [your name]. Which issue should I work on next?" The agent lists the issues assigned to you.

Carrying on from yesterday, or from another app or computer? Send: "I am [your name]. Continue my work." The agent finds your issue and reads its latest **📌 Where I stopped** note, which says where the work is and what comes next.

**One chat, one issue.** When the issue is done, start a new chat for the next one. A long chat about many things confuses the agent.

## While the agent works

- **You never need to remember to pull.** At the start of every chat, and before every upload, the agent runs `pnpm sync`. It brings in the newest code from GitHub, including work you uploaded from another computer. Working without an agent? Run `pnpm sync` yourself before you start.
- **Let it run commands and edit files.** When it asks to run the checks (`pnpm test`, `pnpm lint`), say yes.
- **A question you cannot answer?** Say "I don't know. What do the docs and the decision log say?" If they do not say, ask the project lead and tell the agent the answer.
- **Never paste passwords, keys, codes or anything from a `.env` file** into a chat.
- **Stop and ask the project lead** if the agent wants to delete data, change the dev server (`ramshad-pc`), push to someone else's branch, or change files outside your lane.
- **Religious content** (kitab text, translations, rulings, answers to students' doubts) is never written by the agent. It leaves a `TODO(academic)` note, and the academic team fills it in.

## When you stop for the day

Say: **"I'm stopping now. Leave a note."** The agent saves and uploads your work to your branch, and writes a "📌 Where I stopped" comment on the issue. Tomorrow, any agent (Claude, Codex, Gemini), in any app or on any computer, can carry on from there. You can read the note yourself on the issue's page on GitHub.

## When it is finished

1. **Try it yourself.** Open the page or link the agent gives you. Does it do what the issue asks? Check it in Malayalam and English, and at phone width.
2. **Read the pull request's "In plain words" part.** If anything is unclear or wrong, ask the agent in the same chat to explain or fix it.
3. **The project lead reviews and merges.** Never merge a pull request yourself, and never ask the agent to.

## Words you will see

| Word | What it means |
|---|---|
| Issue | One task on GitHub, with a number like #42. Each issue has one owner |
| Branch | Your own copy of the code for one issue, so your work does not disturb anyone else's |
| Commit | One saved step of changes on a branch |
| Pull request (PR) | A request to add your branch to the main code. The project lead reviews it first |
| `main` | The shared, reviewed code. Nobody changes it directly |
| Test | A small program that checks the code still works. All must pass before a PR is merged |
| Migration | A change to the database's tables. The project lead reviews every one |
| Lane | The part of the project you own (for example, Android or the website) |
| Dev server | Ramshad's computer `ramshad-pc`, which holds everyone's development database and files, reached over Tailscale |

## Extra tools for your agent (optional)

An agent can connect to outside tools through "MCP servers". None is needed. If you add one, keep to these limits:

| Server | Use | Caution |
|---|---|---|
| GitHub | Issues, PRs from the agent | Use a fine-grained token limited to this repo |
| Playwright | Agent can click through the local app | Local only |
| Postgres (read-only) | Agent can inspect the **local** dev DB | Never connect to production |
| Sentry | Read production errors to fix bugs | Read-only token |

## Getting help

Ask the project lead, Muhammed Navar. When the agent and the docs disagree, the [decision log](decision-log.md) wins.
