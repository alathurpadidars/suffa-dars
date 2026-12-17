# Security policy

SUFFA Online Dars handles students' phone numbers, payments and, for the women's track, data that must stay private. Please help us keep it safe.

## Reporting a problem

**Do not open a public issue, discussion or pull request for a security problem.**

Report it privately on GitHub: [**Report a vulnerability**](https://github.com/alathurpadidars/suffa-dars/security/advisories/new) (Security tab → Advisories → Report a vulnerability). Only the maintainers can see the report.

Please include what you found, how to reproduce it, and what an attacker could do with it. Do not access, change or keep other people's data while testing, and do not test against the production site beyond what is needed to show the problem.

We aim to reply within 7 days. There is no bug bounty; we will thank you in the release notes if you wish.

## If you committed a secret by mistake

Tell the project lead at once, even if you deleted it in a later commit: git history keeps it. The secret must be **rotated** (replaced at the provider), not only removed. See [docs/19](docs/19-security-privacy-legal.md) and [docs/27 §6](docs/27-github-repository-rules.md#6-if-a-secret-is-pushed).
