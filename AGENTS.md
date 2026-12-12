# AGENTS.md

This repository's agent and contributor rules live in **[CLAUDE.md](CLAUDE.md)** (single source of truth, so the two never drift). Read it fully before making changes.

Most important:
- Never generate religious/academic content (fiqh, hadith, Quran, tafsir, doubt answers); leave `TODO(academic)` placeholders.
- Never touch secrets or real personal data.
- Money in integer paise; payments confirmed only by verified webhooks.
- Business logic in `apps/api`; one module = one folder with README, owner and tests.
- Malayalam + English strings for all UI text; RTL-safe styles.

Project skills with step-by-step procedures are in `.claude/skills/*/SKILL.md` — read the relevant one even if your tool does not load skills automatically.
