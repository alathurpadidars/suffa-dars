# 27 · GitHub repository rules

What GitHub enforces on [alathurpadidars/suffa-dars](https://github.com/alathurpadidars/suffa-dars), why, and how a maintainer changes it. The everyday workflow for developers is in [CONTRIBUTING.md](../CONTRIBUTING.md) and [09 §4–5](09-sdlc-and-workflow.md#4-git-workflow).

**Prepared:** 16 Dec 2026 (files in PR #4; the GitHub settings are applied by an admin, steps in §9). Anyone who changes a setting on GitHub updates this page in the same week (settings are not in git, so this page is their only record).

## 1. Summary

- `main` is protected by a **ruleset** named `main`: no direct pushes, no force-push, no deletion; every change comes through a pull request with **1 approval**, resolved comments and green CI.
- Pull requests are **squash-merged** only, so `main` has one commit per PR and its message is the PR title (a Conventional Commit, checked by CI).
- **Repository admins** can merge a PR without the approval (needed while the project lead is the only reviewer). They still cannot push to `main` directly.
- Secret scanning with push protection, Dependabot alerts and security updates, and private vulnerability reporting are on.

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
| Require status checks | `checks`, `pr-title` (GitHub Actions) | CI must pass; see §4. Import the ruleset only after the CI workflow is on `main`, or no PR can merge |
| Require code owner review | **off for now** | `CODEOWNERS` lists only the project lead until the seat usernames are known; turn it on when every seat line is filled ([00, still needed #1](00-open-questions.md#-still-needed-from-the-project-lead)) |
| Bypass list | Repository admin role, **for pull requests only** | Lets an admin merge an unapproved PR in an emergency or while working alone. Every bypass is logged under Rules → Insights |

Two reviewers for `auth`, `payments`, permissions, women's-track visibility, migrations and security ([22 §14](22-modular-development-guide.md#14-reviews-and-pull-requests)) is a **team rule**: GitHub rulesets cannot require a different count per path on our plan. `CODEOWNERS` makes GitHub request the right people.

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
| [`workflows/ci.yml`](../.github/workflows/ci.yml) | Job `checks`: runs [`scripts/check-repo-rules.sh`](../.github/scripts/check-repo-rules.sh) (no `.env`/key files, no `.js`/`.jsx` in TypeScript folders, no file over 10 MB); once `pnpm-lock.yaml` exists, also install, lint, type-check and tests. Job `pr-title`: PR title is a Conventional Commit |
| [`CODEOWNERS`](../.github/CODEOWNERS) | Who is asked to review which paths. Seat lines wait for usernames (`TODO(lead)`) |
| [`dependabot.yml`](../.github/dependabot.yml) | Weekly updates for GitHub Actions, monthly for dev-server images; npm to enable after scaffolding |
| [`pull_request_template.md`](../.github/pull_request_template.md), [`ISSUE_TEMPLATE/`](../.github/ISSUE_TEMPLATE/) | What a PR or issue must say; blank issues are off and security reports go to private advisories |

The fuller CI in [09 §6](09-sdlc-and-workflow.md#6-code-quality-gates-ci) (API tests with PostgreSQL, migrations, build, E2E, Flutter) is added by seat A while scaffolding. **Keep the job names `checks` and `pr-title`**, or update the ruleset in the same PR, otherwise every PR waits forever for a check that never runs.

## 5. People and access

| Who | Access | How |
|---|---|---|
| Organisation owners | Owner of `alathurpadidars` | **At least two** trusted people (project lead + one committee member or mentor), so the project never depends on one account |
| Seat developers | **Write** on this repository | Org member, added to a team (for example `developers`) that has Write. Not Admin |
| Volunteers, alumni helpers | **Triage** or **Write** on this repository only | After the contributor agreement ([09 §11](09-sdlc-and-workflow.md#11-contribution-by-outside-volunteers)) |
| Bots and AI agents | Through a person's account or the Claude GitHub App | A person opens or reviews every agent PR |

When someone joins or leaves, follow [20 §3](20-handover-and-maintenance.md#3-handover-and-the-yearly-review): add or remove them from the team, update `CODEOWNERS` and the seat table in [22 §2](22-modular-development-guide.md#2-the-four-seats) in one PR.

**Organisation settings the owners must set by hand** (they cannot be set from this repository):

1. Require two-factor authentication for everyone: [Organization → Authentication security](https://github.com/organizations/alathurpadidars/settings/security).
2. Base permission for members = **No permission** or **Read**, so access comes from teams: [Organization → Member privileges](https://github.com/organizations/alathurpadidars/settings/member_privileges).
3. Create the `developers` team and give it Write on `suffa-dars`: [Organization → Teams](https://github.com/orgs/alathurpadidars/teams).
4. Add a second owner: [Organization → People](https://github.com/orgs/alathurpadidars/people).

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

## 9. One-time setup steps for an admin

The settings in §2 and §3 cannot be changed by an AI agent through the API in our setup, so an admin does them once in the browser (about five minutes):

1. Merge the PR that added `.github/workflows/ci.yml` (PR #4), so the `checks` and `pr-title` jobs exist on `main`.
2. **Ruleset:** [Settings → Rules → Rulesets](https://github.com/alathurpadidars/suffa-dars/settings/rules) → **New ruleset → Import a ruleset** → choose `.github/rulesets/main.json` from your clone → check it shows *Active* and the rules in §2 → **Create**.
3. **Merge settings:** [Settings → General](https://github.com/alathurpadidars/suffa-dars/settings), section *Pull Requests*: untick *Allow merge commits* and *Allow rebase merging*; keep *Allow squash merging* with default message *Pull request title and description*; tick *Always suggest updating pull request branches*, *Allow auto-merge* and *Automatically delete head branches*.
4. **Security:** [Settings → Advanced Security](https://github.com/alathurpadidars/suffa-dars/settings/security_analysis): enable *Private vulnerability reporting*, *Dependabot alerts*, *Dependabot security updates*, and *CodeQL analysis → Default*. Secret scanning and push protection are already on.
5. **Organisation:** the four steps in §5.

Check: open any PR; the merge box should say a review is required and list `checks` and `pr-title`.
