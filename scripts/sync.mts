// `pnpm sync`: bring this checkout up to date before working, and again before
// pushing. It never deletes work and never rewrites history (merge, no rebase).
//
// 1. Stops if there are unsaved (uncommitted) changes: commit them first.
// 2. Fetches GitHub.
// 3. On `main`: fast-forwards to GitHub's `main`.
//    On a work branch: takes in the branch's own commits from GitHub first
//    (work pushed from another computer or chat), then merges the latest `main`.
// 4. Runs `pnpm install` when the packages changed, and says when the database
//    needs `pnpm db:migrate`.
//
// Plain Node (no packages), so it runs the same on macOS, Linux and Windows.
// Exit code 0 = up to date, 1 = stopped (the message says what to do).

import { execFileSync, spawnSync } from 'node:child_process';

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function tryGit(...args: string[]): boolean {
  return spawnSync('git', args, { stdio: 'ignore' }).status === 0;
}

function stop(message: string): never {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

function changedFiles(from: string, to: string): string[] {
  if (from === to) return [];
  return git('diff', '--name-only', from, to).split('\n').filter(Boolean);
}

if (git('status', '--porcelain') !== '') {
  stop(
    'You have changes that are not committed yet. Commit them first (the agent can do it, ' +
      'for example "wip: <what>"), then run `pnpm sync` again. Nothing was changed.',
  );
}

const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
if (branch === 'HEAD')
  stop('You are not on a branch. Check out your work branch, then run `pnpm sync` again.');

console.log('Getting the latest from GitHub…');
if (!tryGit('fetch', '--prune', 'origin')) {
  stop('Could not reach GitHub. Check the internet connection, then run `pnpm sync` again.');
}

const before = git('rev-parse', 'HEAD');
const steps: string[] = [];

function merge(ref: string, label: string): void {
  if (tryGit('merge-base', '--is-ancestor', ref, 'HEAD')) return; // already contained
  const fastForward = tryGit('merge-base', '--is-ancestor', 'HEAD', ref);
  const ok = fastForward ? tryGit('merge', '--ff-only', ref) : tryGit('merge', '--no-edit', ref);
  if (!ok) {
    const conflicts = git('diff', '--name-only', '--diff-filter=U');
    stop(
      `Your work and ${label} both changed the same lines in:\n${conflicts
        .split('\n')
        .map((f) => `    ${f}`)
        .join('\n')}\n  Ask the agent to resolve the conflicts and commit the merge ` +
        '(never with rebase or force-push). To undo instead: `git merge --abort`.',
    );
  }
  steps.push(`took in ${label}`);
}

if (branch === 'main') {
  if (!tryGit('merge-base', '--is-ancestor', 'HEAD', 'origin/main')) {
    stop(
      'Your `main` has commits that are not on GitHub. Work never goes on `main`: ' +
        'ask the agent to move them to a new branch (`git switch -c <branch>`), then run `pnpm sync` again.',
    );
  }
  merge('origin/main', 'the latest main');
} else {
  if (tryGit('rev-parse', '--verify', '--quiet', `origin/${branch}`)) {
    merge(`origin/${branch}`, `your branch's newer work from GitHub`);
  }
  merge('origin/main', 'the latest main');
}

const changed = changedFiles(before, git('rev-parse', 'HEAD'));
if (changed.some((f) => f === 'pnpm-lock.yaml' || f.endsWith('package.json'))) {
  console.log('The packages changed: running pnpm install…');
  const install = spawnSync('pnpm', ['install'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (install.status !== 0) stop('`pnpm install` failed. Show the agent the error above.');
  steps.push('installed the new packages');
}

console.log(
  steps.length === 0
    ? `\n✓ Already up to date: \`${branch}\` has everything from GitHub.`
    : `\n✓ Up to date: on \`${branch}\`, ${steps.join(', then ')} (${changed.length} ${changed.length === 1 ? 'file' : 'files'} changed).`,
);
if (changed.some((f) => f.startsWith('packages/db/migrations/'))) {
  console.log('! The database changed: run `pnpm db:migrate` to update YOUR dev database.');
}
