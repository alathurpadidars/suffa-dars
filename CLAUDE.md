# CLAUDE.md: SUFFA Online Dars

The rules for this repository are in `AGENTS.md`, shared by every AI agent. It is imported here, so Claude Code reads it in full:

@AGENTS.md

## Notes for Claude Code only
- Claude Code reads skills from `.claude/skills/`, which is a copy. **Edit skills in `.agents/skills/`**, then run `pnpm skills:sync` and commit both folders.
- A folder's own `AGENTS.md` is read through the `CLAUDE.md` beside it (for example `apps/web/CLAUDE.md`). When you add an `AGENTS.md` to a folder, add a one-line `CLAUDE.md` that imports it.
