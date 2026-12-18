# Contributing to SUFFA Online Dars

Thank you for helping. This page is the short version; lanes and owners are in [AGENTS.md](AGENTS.md#team-and-lanes), how a module is built is in [docs/22](docs/22-modular-development-guide.md), and what GitHub enforces is in [docs/27](docs/27-github-repository-rules.md).

New developer? Start with [docs/working-with-ai.md](docs/working-with-ai.md) and [docs/run-on-your-laptop.md](docs/run-on-your-laptop.md).

## The rules in one minute

1. **Never push to `main`.** GitHub blocks it. Every change goes through a pull request (PR).
2. **One issue, one branch, one small PR** (under about 400 changed lines).
3. **Branch names:** `feat/<module>-<short>`, `fix/<module>-<short>`, `docs/<short>`, `chore/<short>`. Example: `feat/payments-refund-approval`.
4. **PR title = Conventional Commit**, because PRs are squash-merged and the title becomes the commit on `main`. Example: `feat(payments): add refund approval`. Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `perf`, `build`, `ci`, `style`, `revert`. CI checks this.
5. **CI must be green** and **one other person must approve**. A new push after the approval needs a new approval. All review comments must be resolved.
6. **Squash and merge**, then the branch is deleted automatically.
7. **Never commit secrets** (`.env`, keys, service-account files) or real personal data. CI and GitHub secret scanning block the common cases, but you are the first check.
8. **Never write religious content** (fiqh, hadith, Quran, tafsir, doubt answers). Leave `TODO(academic): …`. See [AGENTS.md](AGENTS.md).

## Step by step

```bash
git switch main && git pull                      # start from the latest main
git switch -c feat/payments-refund-approval      # your branch
# … work, commit often (Conventional Commit messages are nice, not required) …
git push -u origin feat/payments-refund-approval # push every evening, even unfinished
```

Then on GitHub:

1. Open a PR (use **Draft** while unfinished). Fill in the template and link the issue: `Closes #123`.
2. GitHub asks `NavarMP` and `alathurpadidars` to review automatically from [`.github/CODEOWNERS`](.github/CODEOWNERS); only their approval counts (decision log D-30). If the PR touches another lane's folders, also ask that lane's owner to look ([AGENTS.md](AGENTS.md#team-and-lanes)).
3. Fix what CI and the reviewer find. Push to the same branch.
4. When approved and green: **Squash and merge**.

If `main` moved on and your PR has conflicts: `git switch main && git pull && git switch - && git merge main`, fix, push. Do not force-push a branch someone else is reviewing.

## Reviewing

Check in this order: correct → safe (permissions, women's-track privacy, money in paise) → migrations → readable → tested → documented. Be kind and specific; suggest, don't rewrite. Review within 48 hours, or say you can't.

Areas that need **two** reviewers (team rule; GitHub only enforces one): `auth`, `payments`, permissions, women's-track visibility, database migrations, security. See [docs/27 §2](docs/27-github-repository-rules.md#2-the-main-ruleset).

## AI coding agents

Agents follow [AGENTS.md](AGENTS.md) (Claude Code reads it through `CLAUDE.md`) and the same PR rules. A person who opens an agent's PR is responsible for it, and a person reviews it.

## Security problems

Do not open a public issue. See [SECURITY.md](SECURITY.md).
