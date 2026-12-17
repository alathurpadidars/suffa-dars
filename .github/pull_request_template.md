## What and why
<!-- What does this PR change, and why? Link the issue: Closes #123 -->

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
- [ ] Feature flag set if the feature is unfinished
