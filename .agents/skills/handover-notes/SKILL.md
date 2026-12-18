---
name: handover-notes
description: Produce a handover document for a SUFFA module, lane or role when its owner steps down or it changes hands, at any time of year. Use when ownership of a module, account or process changes.
---

# Handover notes

Read `docs/20-handover-and-maintenance.md` first. Output goes to `docs/handover/<YYYY>-<module>.md` and the module `README.md` owner fields are updated in the same PR.

## Gather
1. Module README, its folder under `apps/api/src/modules/<module>/`, web pages, schema file, tests.
2. `git log --since="12 months ago" -- <module paths>` — summarise main changes and who made them.
3. Open issues and PRs with the `mod:<module>` label.
4. Related ADRs in `docs/decisions/`.
5. Sentry errors and support tickets for the module in the last 3 months (ask the owner to paste a summary; do not paste personal data).

## Write (template)
- **Module / role**, outgoing owner, incoming owner, backup owner, date (Gregorian + Hijri).
- **What it does** in 3–5 sentences.
- **How it works:** key files, tables, events, external services, feature flags.
- **Accounts and secrets involved** (names only — never values) and who holds access in the password manager.
- **Recurring tasks** (daily/weekly/yearly), e.g. "renew WhatsApp template", "rotate Razorpay webhook secret".
- **Known problems and tech debt**, with issue links.
- **Open work in progress.**
- **Things I wish I had known.**
- **Checklist for the incoming owner:** run tests locally, deploy to staging, fix one small issue, review one PR, read the ADRs.

## Finish
- Update the module README owner/backup owner.
- Remove the outgoing person's access that is no longer needed (list it in the PR for an admin).
