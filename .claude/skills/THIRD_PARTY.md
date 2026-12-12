# Third-party skills in this folder

Most skills here were written for SUFFA. The six below come from other publishers. They are **vetted copies**: someone read every `SKILL.md` and checked the scripts before they were committed, so every developer gets the same version.

| Skill | Publisher | Source | Commit | Licence |
|---|---|---|---|---|
| `frontend-design` | Anthropic | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt`) |
| `webapp-testing` | Anthropic | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt`) |
| `skill-creator` | Anthropic | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/skill-creator) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt`) |
| `pdf` | Anthropic | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/pdf) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt`) |
| `xlsx` | Anthropic | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/xlsx) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt`) |
| `next-performance` | Vercel | [vercel/next.js](https://github.com/vercel/next.js/tree/canary/skills/next-performance) | `6139ca437e38c278589f2393a16261fbcdf03cda` | MIT (`LICENSE.txt`, copied from the repo's `license.md`) |

Copied on **11 Dec 2026 (2 Rajab 1448)**. The files are unchanged from the source; only `LICENSE.txt` was added to `next-performance`.

## What the vetting checked

- Read each `SKILL.md` in full for instructions that would conflict with [`CLAUDE.md`](../../CLAUDE.md) (secrets, religious content, pushing or deploying on its own). None found.
- Searched every script for network calls and process execution. Findings, all expected:
  - `webapp-testing/scripts/with_server.py` starts your local dev server and waits on a `localhost` port.
  - `skill-creator/scripts/` runs `claude -p` to test skill descriptions (uses your own Claude Code login), and its eval viewer HTML loads Google Fonts and SheetJS from a CDN.
  - `xlsx/scripts/` runs LibreOffice (`soffice`) headless to recalculate formulas.
- No script sends project data anywhere else.

## What they need on your machine

| Skill | Needs |
|---|---|
| `webapp-testing` | Python 3 and `pip install playwright` (or the Node Playwright in `apps/web`) |
| `pdf` | Python 3 with `pypdf`, `pdfplumber`, `reportlab` (optional: `pdf2image`, `pytesseract` for scanned pages); `poppler-utils` and `qpdf` command-line tools |
| `xlsx` | Python 3 with `openpyxl`, `pandas`, `markitdown`; LibreOffice for formula recalculation |
| `skill-creator` | Claude Code CLI (`claude`) for its evaluation scripts |
| `frontend-design`, `next-performance` | Nothing extra |

## Updating a third-party skill

1. Read the new upstream version (all of `SKILL.md`, and diff the scripts).
2. Replace the folder, keep its `LICENSE.txt`, and update the commit and date in the table above.
3. Open a PR titled `chore(skills): update <skill> to <short sha>` so the tech lead can review the diff.

Never edit a third-party skill in place to fit SUFFA. Write a SUFFA skill next to it instead (the `skill-creator` skill helps), so updates stay a clean copy.

## Related skills not installed

- `next-performance` points to Vercel's [`next-bundle-optimizer`](https://github.com/vercel/next.js/tree/canary/skills/next-bundle-optimizer) for deep bundle audits, and that one points to `next-cache-components-optimizer`, `next-partial-prefetching-optimizer` and `next-dev-loop`. They are not installed. Add them the same way once `apps/web` exists and the team needs them.
- Anthropic's `doc-coauthoring` was suggested in [docs/10](../../docs/10-ai-agent-setup.md) but not chosen for the repo. Install it on your own machine if you want it.
