# 27 · GitHub repository rules

What GitHub enforces on [alathurpadidars/suffa-dars](https://github.com/alathurpadidars/suffa-dars), why, and how a maintainer changes it. The everyday workflow for developers is in [CONTRIBUTING.md](../CONTRIBUTING.md).

**Set up:** 16 Dec 2026 (files in PR #4; the GitHub settings in §2–4 were applied the same evening from the `alathurpadidars` account). Anyone who changes a setting on GitHub updates this page in the same week (settings are not in git, so this page is their only record).

## 1. Summary

- `main` is protected by a **ruleset** named `main`: no direct pushes, no force-push, no deletion; every change comes through a pull request with **1 approval from `NavarMP` or `alathurpadidars`** (decision log D-30), resolved comments and green CI. Other developers' approvals do not count.
- Pull requests are **squash-merged** only, so `main` has one commit per PR and its message is the PR title (a Conventional Commit, checked by CI).
- **Repository admins** can merge a PR without the approval. They still cannot push to `main` directly. The repository belongs to the personal account `alathurpadidars` (not an organisation), so that account is the only admin; collaborators such as `NavarMP` have Write and cannot bypass.
- Secret scanning with push protection, Dependabot alerts, malware alerts and grouped security updates, CodeQL default setup and private vulnerability reporting are on.

## 2. The `main` ruleset

Settings → Rules → Rulesets → [`main`](https://github.com/alathurpadidars/suffa-dars/rules). Target: the default branch. The ruleset is kept as [`.github/rulesets/main.json`](../.github/rulesets/main.json): an admin creates or restores it with **New ruleset → Import a ruleset** and that file. When the ruleset changes on GitHub, export it (⋯ → Export) and commit the file in the same week.

| Rule | Setting | Why |
|---|---|---|
| Restrict deletions | on | `main` can never be deleted |
| Block force pushes | on | History on `main` is never rewritten |
| Require linear history | on | One straight line of squash commits; easy to read and revert |
| Require a pull request | 1 approval | A second pair of eyes on every change |
| Dismiss stale approvals | on | A push after approval needs a fresh approval |
| Require approval of the most recent push | on | The last person who pushed cannot be the only approver |
| Require conversation resolution | on | Review comments are answered, not ignored |
| Allowed merge method | Squash only | See §1 |
| Require status checks | `checks`, `pr-title` (GitHub Actions) | CI must pass; see §4. A PR opened before `ci.yml` reached `main` gets the checks after **Update branch** |
| Require code owner review | **on** | Only the project lead (`NavarMP`) or the ADSA organisation account (`alathurpadidars`) approves (decision log D-30). `CODEOWNERS` lists both for every path; one approval from either is enough. The organisation account keeps the project manageable when the lead is away and after he leaves. A PR cannot be approved by its author, so agent PRs (opened as `alathurpadidars`) are approved as `NavarMP`, and PRs opened as `NavarMP` are approved as `alathurpadidars` |
| Bypass list | Repository admin role, **for pull requests only** | Lets an admin merge an unapproved PR in an emergency or while working alone. Every bypass is logged under Rules → Insights |

There is no second-reviewer rule (D-30 replaces the earlier team rule of two reviewers for `auth`, `payments`, permissions, women's-track visibility, migrations and security). A lane owner may still be asked to look at a PR that touches their folders, but only an approval from `NavarMP` or `alathurpadidars` counts.

## 3. Repository settings

Settings → [General](https://github.com/alathurpadidars/suffa-dars/settings):

| Setting | Value |
|---|---|
| Allow merge commits / rebase merging | off |
| Allow squash merging | on, default message = PR title and description |
| Always suggest updating pull request branches | on |
| Allow auto-merge | on (merges by itself once approved and green) |
| Automatically delete head branches | on |

## 4. CI and other files in `.github/`

| File | What it does |
|---|---|
| [`workflows/ci.yml`](../.github/workflows/ci.yml) | Job `checks`: runs [`scripts/check-repo-rules.sh`](../.github/scripts/check-repo-rules.sh) (no `.env`/key files, no `.js`/`.jsx` in TypeScript folders, no file over 10 MB); once `pnpm-lock.yaml` exists, also install, lint, type-check and tests; once `packages/db` exists, also that every database schema change has its migration (`pnpm db:generate`). Job `pr-title`: PR title is a Conventional Commit |
| [`CODEOWNERS`](../.github/CODEOWNERS) | Who must approve: `NavarMP` or `alathurpadidars`, for every path (D-30) |
| [`dependabot.yml`](../.github/dependabot.yml) | Weekly updates for GitHub Actions, monthly for dev-server images; npm to enable after scaffolding |
| [`pull_request_template.md`](../.github/pull_request_template.md), [`ISSUE_TEMPLATE/`](../.github/ISSUE_TEMPLATE/) | What a PR or issue must say; blank issues are off and security reports go to private advisories |

The fuller CI in [09 §6](09-sdlc-and-workflow.md#1-code-quality-gates-ci) (API tests with PostgreSQL, migrations, build, E2E, Flutter) is added by lane 1 (platform, the project lead) while scaffolding. **Keep the job names `checks` and `pr-title`**, or update the ruleset in the same PR, otherwise every PR waits forever for a check that never runs.

## 5. People and access

The repository is owned by the **personal account** `alathurpadidars`, not by a GitHub organisation. On a personal account there are only two levels: the owner (admin) and collaborators (Write).

| Who | Access | How |
|---|---|---|
| `alathurpadidars` (ADSA account) | Owner / admin | The only account that can change settings or bypass the ruleset |
| Lane owners ([`AGENTS.md`](../AGENTS.md#team-and-lanes)), project lead (`NavarMP`) | Collaborator (Write) | [Settings → Collaborators](https://github.com/alathurpadidars/suffa-dars/settings/access) → Add people |
| Volunteers, alumni helpers | Collaborator (Write) | After the contributor agreement ([CONTRIBUTING.md](../CONTRIBUTING.md)) |
| AI agents | Act through a person's or the ADSA account | A person reviews every agent PR |

Pull requests opened by agents from the project's Claude sessions are authored by `alathurpadidars`, so a collaborator (today `NavarMP`) can approve them; a PR cannot be approved by its own author.

When someone joins or leaves, follow [20 §3](20-handover-and-maintenance.md#3-handover-and-the-yearly-review): add or remove them as collaborator, update the lanes table in [`AGENTS.md`](../AGENTS.md#team-and-lanes) in one PR.

**Still to do by the account holder:**

1. Turn on two-factor authentication for `alathurpadidars` (it is off): [Settings → Password and authentication](https://github.com/settings/security). Save the recovery codes in the ADSA password manager. Every collaborator should turn it on for their own account too.
2. Keep the account's sign-in (today a Google account) and recovery codes with two trusted people, so the project never depends on one person.
3. Later, consider moving the repository to a free GitHub **organisation** owned by ADSA, which allows several owners, teams and an organisation-wide 2FA rule. A transfer keeps issues, PRs and redirects, but it is a big step: record it in an ADR first.

## 6. If a secret is pushed

1. Tell the project lead at once.
2. **Rotate** the secret at the provider (Razorpay, Cloudflare, Firebase, Resend, …). Deleting the commit is not enough: forks, clones and caches keep it.
3. Then remove it from the branch. If it reached `main`, an admin decides with the mentor whether to rewrite history (this needs a temporary ruleset change, recorded here).

Push protection stops most known secret formats before they reach GitHub. If it blocks your push, remove the secret from the commit; do not click "allow".

## 7. Public or private

The repository is **public** today. On GitHub's free plan, rulesets, branch protection, required reviews, CODEOWNERS enforcement and CodeQL code scanning work **only on public repositories**; a private repository needs a paid plan (GitHub Team) or GitHub's free Team plan for verified non-profits ([GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)). If the repository is made private on the free plan, everything in §2 stops being enforced.

Because it is public: never commit anything that is not fit to publish (secrets, personal data, unreleased academic material the asatid have not cleared for publication). TODO(lead): confirm the academic team is happy for `Academic/` and `docs/academics/` to be public.

## 8. Changing these rules

Open a PR that changes this page and explains why; an admin changes the setting on GitHub after the PR is approved. A change that weakens protection for good (for example removing required reviews) needs an ADR.

## 9. Restoring the settings

If the settings are ever lost (for example after moving the repository), the admin repeats what was done on 16 Dec 2026:

1. **Ruleset:** [Settings → Rules → Rulesets](https://github.com/alathurpadidars/suffa-dars/settings/rules) → **New ruleset → Import a ruleset** → `.github/rulesets/main.json` → **Create**. The CI workflow must already be on `main`.
2. **Merge settings:** [Settings → General](https://github.com/alathurpadidars/suffa-dars/settings), *Pull Requests*: only *Allow squash merging* (default message *Pull request title and description*); tick *Always suggest updating pull request branches*, *Allow auto-merge*, *Automatically delete head branches*.
3. **Security:** [Settings → Advanced Security](https://github.com/alathurpadidars/suffa-dars/settings/security_analysis): private vulnerability reporting, dependency graph, Dependabot alerts, malware alerts, security updates, grouped security updates, CodeQL → Default, secret protection with push protection. Leave the paid AI scan features off.

Check: open any PR; the merge box should say a review is required and list `checks` and `pr-title`.
