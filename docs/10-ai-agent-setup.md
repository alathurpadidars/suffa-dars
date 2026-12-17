# 10 · AI Agent Setup (Claude Code and others)

Student developers will use AI coding agents (Claude Code, Cursor, Copilot, Gemini, Codex…). This document sets them up so that **any agent follows the same project rules**, and future generations inherit that knowledge.

## 1. What is in the repo

| File / folder | Read by | Purpose |
|---|---|---|
| [`AGENTS.md`](../AGENTS.md) | Every agent: Codex and others read it directly; Claude Code through `CLAUDE.md`; Gemini CLI through `.gemini/settings.json` | The single source of project rules, commands, lanes, module contract, things never to do ([decision log](decision-log.md) D-15) |
| [`CLAUDE.md`](../CLAUDE.md) | Claude Code | Imports `AGENTS.md`, plus a few notes only Claude needs |
| [`.gemini/settings.json`](../.gemini/settings.json) | Gemini CLI | Tells Gemini to read `AGENTS.md` |
| [`.agents/skills/`](../.agents/skills/) | Codex, Gemini CLI and other tools that read Agent Skills from `.agents/skills` | Step-by-step playbooks for recurring SUFFA tasks. **Edit skills here only** |
| `.claude/skills/` | Claude Code | An exact copy of `.agents/skills/`, made by `pnpm skills:sync`; CI fails if they differ |

## 2. Project skills (added in this PR)

These are written specifically for SUFFA, so they stay correct when the team changes. Each is a folder with a `SKILL.md`.

| Skill | Use it when… |
|---|---|
| [`new-module`](../.agents/skills/new-module/SKILL.md) | Starting a new feature module (API plugin + web pages + tests + README with owner) |
| [`db-migration`](../.agents/skills/db-migration/SKILL.md) | Changing the database schema safely (expand → migrate → contract) |
| [`curriculum-import`](../.agents/skills/curriculum-import/SKILL.md) | Turning a module-distribution PDF/Sheet from the academic team into seed CSV |
| [`write-adr`](../.agents/skills/write-adr/SKILL.md) | Recording an architecture decision |
| [`i18n-strings`](../.agents/skills/i18n-strings/SKILL.md) | Adding Malayalam/English/Arabic UI text with correct RTL handling |
| [`handover-notes`](../.agents/skills/handover-notes/SKILL.md) | A module or seat is changing hands; produce the handover document |

## 3. Third-party skills (installed)

> ✅ **Decided 11 Dec 2026** ([P1](00-open-questions.md#p-agent-skills-and-repository-conventions)): vetted copies of these skills are committed in `.agents/skills/` (copied to `.claude/skills/` for Claude Code), so every developer and lab machine gets the same version. Source, commit, licence, what was checked and what each needs on your machine are in [`.agents/skills/THIRD_PARTY.md`](../.agents/skills/THIRD_PARTY.md).

| Skill | Publisher | Why for SUFFA |
|---|---|---|
| [`frontend-design`](../.agents/skills/frontend-design/SKILL.md) | Anthropic (`anthropics/skills`) | Higher-quality, less generic UI for the student and teacher portals |
| [`webapp-testing`](../.agents/skills/webapp-testing/SKILL.md) | Anthropic | Drives Playwright to test the web app's critical journeys |
| [`skill-creator`](../.agents/skills/skill-creator/SKILL.md) | Anthropic | For writing new SUFFA skills properly |
| [`pdf`](../.agents/skills/pdf/SKILL.md) | Anthropic | Reading academic PDFs (module distributions, kitab pages) |
| [`xlsx`](../.agents/skills/xlsx/SKILL.md) | Anthropic | Curriculum and finance spreadsheets |
| [`next-performance`](../.agents/skills/next-performance/SKILL.md) | Vercel (`vercel/next.js`) | Diagnosing slow Next.js routes (from the Next.js 16.5 release) |

Not in the repo, install on your own machine if you want them: Anthropic's `doc-coauthoring` (writing these docs with the committee), and Vercel's `next-bundle-optimizer`, which `next-performance` hands off to for deep bundle audits. Add it to the repo the same way once `apps/web` exists.

```bash
npx skills add anthropics/skills --skill doc-coauthoring   # personal install example
```

**Updating:** never edit a third-party skill in place. Follow the update steps in `THIRD_PARTY.md` (read the new version, replace the folder, record the commit) in a `chore(skills): …` PR.

For Flutter, Fastify, Drizzle and Better Auth, prefer skills **published by the tool's own maintainers** if they exist (search [skills.sh](https://skills.sh)). Avoid unknown publishers.

## 4. Rules for using AI on this project

These are also in `CLAUDE.md`, so agents see them.

1. **Never generate religious content.** No AI-written fiqh rulings, hadith translations, tafsir, Malayalam explanations of kitab text, or doubt answers. Academic content comes only from approved asatid. AI may format, transliterate for search, or check typos **only** when an ustad reviews the result.
2. **No real student data in prompts.** Use seed/demo data. Never paste production data, phone numbers, or payment details into any AI tool.
3. **No secrets.** Agents must never read or print `.env` files or production keys.
4. **You own the code.** AI-written code goes through the same PR review, tests and docs as human code. The PR author must understand every line.
5. **Small PRs.** Ask the agent for one module/feature at a time.
6. **Update docs.** When an agent changes behaviour, it updates the module README and these docs in the same PR.

## 5. Suggested MCP servers (optional, per developer)

| Server | Use | Caution |
|---|---|---|
| GitHub | Issues, PRs from the agent | Use a fine-grained token limited to this repo |
| Playwright | Agent can click through the local app | Local only |
| Postgres (read-only) | Agent can inspect the **local** dev DB | Never connect to production |
| Sentry | Read production errors to fix bugs | Read-only token |

## 6. Keeping it current

- The **tech lead** reviews `CLAUDE.md` and skills each phase.
- When a skill gives wrong instructions, fix the skill in the same PR as the code.
- Whenever a module or seat changes hands, the outgoing owner runs `handover-notes`. At the yearly review (Sha'ban) the team updates `CLAUDE.md` ([20 §3](20-handover-and-maintenance.md#3-handover-and-the-yearly-review)).
