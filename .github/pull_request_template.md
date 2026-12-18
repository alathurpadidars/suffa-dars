## In plain words
<!-- For a reviewer who does not read code: what changes for students or staff, how to try it (a link or one command), and what could go wrong. Closes #123 -->

## What and why (technical)
<!-- What the code changes, and why. -->

## Screenshots
<!-- UI changes: mobile + desktop, Malayalam + English. Delete if not UI. -->

## How I tested
<!-- Commands run, what you checked locally (phone width + desktop, ml + en), devices used -->

## Database / migrations
<!-- None, or: what changes, is it backwards compatible, how to roll back -->

## Checklist
- [ ] PR title is a Conventional Commit, e.g. `feat(payments): add refund approval` (it becomes the commit on `main`)
- [ ] Small and focused (one feature/fix)
- [ ] Tests added/updated, including forbidden cases (other role / other track / other batch)
- [ ] UI strings added in `ml` and `en` (and `ar` where needed); RTL checked
- [ ] Permissions enforced in the API, not only hidden in the UI
- [ ] No secrets, `.env` files or real personal data
- [ ] No AI-generated religious content
- [ ] Module README / docs / ADR updated if behaviour changed
- [ ] Decisions, choices waiting for the lead, lessons or account changes written to `docs/decision-log.md` or `docs/memory/` (today's journal line added)
- [ ] Feature flag set if the feature is unfinished
