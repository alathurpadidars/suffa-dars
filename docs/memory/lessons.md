# Lessons

Things that went wrong once, and what we do now so they don't happen again. Newest at the bottom of each section. Each lesson gives the date, what happened, and the rule.

## GitHub and pull requests

**Stacked pull requests and squash merges (18 Dec 2026).** When pull request A is squash-merged, GitHub moves pull request B (built on A's branch) onto `main`, where it now conflicts. Approving B early is dangerous: on 18 Dec, PR 57 was merged 19 seconds after its approval into PR 56's old branch instead of `main`, and its changes had to be opened again as PR 67.
*Rule:* stacked pull requests stay **drafts** until the one below has merged. Then the agent fetches the branch, merges `origin/main` into it (never rebase), keeps the branch's side where `main` equals the old lower branch (`git checkout --ours`), checks the result, pushes, and marks it ready. Better: make pull requests independent of each other whenever the work allows.

**A push drops the approval (18 Dec 2026).** `main`'s ruleset asks for approval of the last push, so any push after approval, even a conflict fix, dismisses it.
*Rule:* after pushing to an approved pull request, ask the reviewer to approve again.

**Agents cannot change repository settings (16 Dec 2026).** The cloud agent's network refuses rulesets, settings and branch deletions through the GitHub API.
*Rule:* the account owner does these in the browser; the agent gives the steps.

## Tools

**pnpm's minimum release age (17 Dec 2026).** pnpm refuses packages published too recently.
*Rule:* never add an exclusion; pin an older version instead (the AWS SDK is pinned at 3.1190.0).

**`turbo` in a cloud agent's container (17 Dec 2026).** `pnpm typecheck` and `pnpm test` can fail there with "Exec format error".
*Rule:* in the cloud, run `pnpm -r run typecheck` and `pnpm -r run test`. On laptops the normal commands work.

**Node version (17 Dec 2026).** The repository needs Node 24 or newer.

**CI pnpm cache (17 Dec 2026).** `actions/setup-node`'s automatic pnpm cache broke CI (PR 8).
*Rule:* keep `package-manager-cache: false`.

**Sample data drifted from the API (18 Dec 2026).** The website's tests ran only against its own sample data, so its clients kept calling API routes that never existed (`/v1/me`, `/v1/admin/students`) and its sample courses kept codes and subjects the seed did not have. Every check was green; the website would have failed on the real API.
*Rule:* the sample catalogue is built from the seed (`@suffa/db/catalogue`), and `apps/web/lib/api/routes.test.ts` fails when the website calls a route the API lacks. A route that is not built yet goes in its list with the issue that builds it (#98).

## Dev server (Windows PC `ramshad-pc`)

**Docker and Tailscale on Windows (11 Dec 2026).** Bind mounts in the compose file trigger a Docker Desktop file-sharing prompt, and `localhost` in `tailscale serve` targets can reach IPv6 and the wrong program.
*Rule:* use inline `configs` instead of bind mounts, `127.0.0.1` instead of `localhost`, and run the scripts in Git Bash. Another PostgreSQL already on that PC keeps port 5432; ours is on 5433. Never touch the other one.

## Working with the team

**"The team rotates every year" was wrong (11 Dec 2026).** Developers may keep their job for all seven years of the dars, and as alumni.
*Rule:* never describe the team as rotating; a handover happens only when someone steps down.

**Facts lived only in one agent's memory (18 Dec 2026).** Decisions taken on decision cards, and lessons like the ones above, were kept only in Claude's own project memory, so Codex, Gemini or another account could not see them.
*Rule:* the repository is the project's memory ([`README.md`](README.md)); write it here the same day.
