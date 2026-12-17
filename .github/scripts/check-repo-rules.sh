#!/usr/bin/env bash
# Repository rules that CI checks on every pull request, even before the app
# exists. Each rule matches a hard rule in AGENTS.md. Run locally with:
#   bash .github/scripts/check-repo-rules.sh
set -uo pipefail

fail=0
problem() { echo "::error::$1"; fail=1; }

# Rule 3: no .env files (only .env.example), keys or service-account files.
while IFS= read -r f; do
  case "$(basename "$f")" in
    .env.example) ;;
    .env|.env.*|*.env) problem "Secrets file committed: $f (only .env.example is allowed)" ;;
    *.pem|*.p12|*.jks|*.keystore|google-services.json|GoogleService-Info.plist|*firebase-adminsdk*.json|*service-account*.json)
      problem "Credential file committed: $f" ;;
  esac
done < <(git ls-files)

if git grep -I -n -E -e '-----BEGIN ([A-Z]+ )?PRIVATE KEY-----' -- . ':!.github/scripts/check-repo-rules.sh' >/dev/null; then
  git grep -I -n -E -e '-----BEGIN ([A-Z]+ )?PRIVATE KEY-----' -- . ':!.github/scripts/check-repo-rules.sh' | cut -d: -f1,2 \
    | while IFS= read -r where; do echo "::error::Private key in $where"; done
  fail=1
fi

# Rule 9: TypeScript only in apps/web, apps/api, apps/worker and packages.
while IFS= read -r f; do
  problem "JavaScript source file (TypeScript only, AGENTS.md rule 9): $f"
done < <(git ls-files -- 'apps/web' 'apps/api' 'apps/worker' 'packages' | grep -E '\.(js|jsx)$' || true)

# Large files: keep the repository small enough to clone on a hostel network.
while IFS= read -r f; do
  [ -f "$f" ] || continue
  size=$(wc -c < "$f")
  if [ "$size" -gt 10485760 ]; then
    problem "File over 10 MB: $f ($((size / 1048576)) MB). Put media in Cloudflare Stream or storage, not in git."
  fi
done < <(git ls-files)

# Agent skills: .agents/skills is the source; .claude/skills must be an exact
# copy (Claude Code reads only .claude/skills). Fix with: pnpm skills:sync
if ! bash scripts/sync-skills.sh --check; then
  problem "The skills in .claude/skills differ from .agents/skills. Edit .agents/skills, then run: pnpm skills:sync"
fi

if [ "$fail" -ne 0 ]; then
  echo "Repository rules failed. See AGENTS.md (Hard rules) and docs/27-github-repository-rules.md."
  exit 1
fi
echo "Repository rules passed."
