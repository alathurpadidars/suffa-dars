---
name: write-adr
description: Record a SUFFA architecture decision as an ADR in docs/decisions. Use when choosing or changing a framework, service provider, data model approach, hosting, security approach, or anything hard to reverse.
---

# Write an ADR

1. Find the next number: list `docs/decisions/` and take the highest `NNNN` + 1.
2. Copy `docs/decisions/template.md` to `docs/decisions/NNNN-kebab-title.md`.
3. Fill in:
   - **Status:** `Proposed` (until the Technical Committee or project lead accepts it).
   - **Date** in Gregorian and Hijri.
   - **Context:** the problem, constraints (budget, rotating student team, deadline, users in India/Gulf).
   - **Options considered:** at least two, with honest pros/cons.
   - **Decision:** one or two sentences.
   - **Consequences:** what gets easier/harder, follow-up tasks, when to revisit.
   - **Related:** question IDs from `docs/00-open-questions.md`, issues, PRs.
4. Add a row to `docs/decisions/README.md` and, if architectural, to the table in `docs/04-architecture.md` §13.
5. If it answers an open question, mark that question answered in `docs/00-open-questions.md` with a link to the ADR.
6. If it replaces an older ADR, set the old one's status to `Superseded by NNNN` (do not delete or rewrite its content).
