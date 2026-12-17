#!/usr/bin/env bash
# Copies the agent skills from .agents/skills (the source, read by Codex and
# Gemini CLI) to .claude/skills (read by Claude Code, which does not read
# .agents). Never edit .claude/skills by hand: edit .agents/skills, then run
#   pnpm skills:sync                      (or: bash scripts/sync-skills.sh)
# CI runs `bash scripts/sync-skills.sh --check`, which fails if they differ.
set -euo pipefail
cd "$(dirname "$0")/.."

src=.agents/skills
dst=.claude/skills

if [ "${1:-}" = "--check" ]; then
  if diff -r -q "$src" "$dst" >/dev/null 2>&1; then
    echo "Skills: .claude/skills matches .agents/skills."
    exit 0
  fi
  diff -r -q "$src" "$dst" || true
  exit 1
fi

rm -rf "$dst"
mkdir -p "$(dirname "$dst")"
cp -R "$src" "$dst"
echo "Copied $src to $dst."
