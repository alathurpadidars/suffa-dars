# 20 · Handover and Maintenance

SUFFA Online Dars must outlive every individual who builds it. This document is the plan for that.

✅ **Known** ([N1](00-open-questions.md#n-team-development-process-handover), [N2](00-open-questions.md#n-team-development-process-handover)): students usually stay at the dars for about **7 years**, and a developer **may keep the same job for all of those years and go on doing it as an alumnus** (project lead, 11 Dec 2026). Developers are free in the evenings and from **Thursday noon to Saturday 9:30 AM**, with 3 days' leave a month.

## 1. Long service and the ladder

**Nobody is rotated out by the calendar.** A seat ([22 §2](22-modular-development-guide.md#2-the-four-seats)), a module or a role stays with the person who holds it for as long as they are willing and able, through their years at the dars and after they graduate. It changes hands only when that person steps down ([§3](#3-handover-and-the-yearly-review)).

The ladder below describes how a developer **grows**, not a timetable. People move up when they are ready and when there is a place, and a new student starts at the first step whenever they join.

```mermaid
flowchart LR
  Y1["Learner"] --> Y3["Contributor<br/>and backup owner"]
  Y3 --> Y5["Seat or module owner<br/>and reviewer"]
  Y5 --> Y7["Tech lead<br/>and mentor"]
  Y5 --> AL["After graduation:<br/>keeps the seat as an alumnus,<br/>or steps back to advisor"]
  Y7 --> AL
```

| Stage | Who | Responsibilities | Access |
|---|---|---|---|
| **Learner** | A student who has just joined the team | Courses, small `good first issue` tasks, docs fixes, testing | Repo (write via PR), preview/staging |
| **Contributor / backup owner** | Has merged real work in one module | Features in one module, reviews in that module, on-call shadow | + staging admin |
| **Seat or module owner** | Holds a seat, for as many years as they wish | Design, reviews, releases, keeping the module README current | + production read (logs, Sentry) |
| **Tech lead / mentor** | The holder of seat A, or a senior owner | Architecture, ADRs, releases, accounts, mentoring | + production admin (2FA) |
| **Alumnus who keeps a seat** | A graduate who continues the same job | The same as before graduation | The same as the seat, while active; checked at the yearly review |
| **Alumni advisor** | A graduate who has stepped back | Occasional reviews, emergencies | Read-only, checked at the yearly review |

**Rule of two:** every module, account and process has an **owner and a backup**, where possible from **different batches**, so that one person's exams, illness, new job or departure never leaves a module orphaned. Long service makes the backup more important, not less: the longer one person holds a seat, the more of it lives only in their head.

## 2. Recruiting and training

| When | Activity |
|---|---|
| Shawwal | Announce "SUFFA Tech" intake to new dars students; short aptitude task |
| Dhu al-Qa'dah – Muharram | **Learner course** (hosted as a private course *on SUFFA itself*): Git & GitHub, HTML/CSS, TypeScript, React/Next.js basics, SQL basics, this documentation |
| Weekly | Learners pair with contributors during the Thursday–Saturday build block |
| Yearly | One internal "build week" during a monthly leave period (optional) |

Onboarding checklist for every new developer:

- [ ] Read [01](01-project-overview.md), [04](04-architecture.md), [09](09-sdlc-and-workflow.md), [18](18-environment-setup.md), [`CLAUDE.md`](../CLAUDE.md)
- [ ] GitHub account with 2FA, added to the org team
- [ ] Run the app locally against the dev server ([18](18-environment-setup.md)) and sign in with a test number
- [ ] Fix one `good first issue` and get it merged
- [ ] Review one PR
- [ ] Shadow one release

## 3. Handover and the yearly review

### 3.1 When a seat changes hands

Only when one of these happens, at any time of year:

- the holder **steps down** (other duties, a job, leaving the team), or asks to swap seats;
- the holder has been **unreachable** for a long time and the backup has been covering;
- the tech lead and the project lead agree that a change is needed.

A short absence (exams, monthly leave, travel) is **not** a handover: the backup covers and the seat stays with its holder.

| Step | Activity |
|---|---|
| 1 | The holder tells the tech lead, with **four weeks' notice** where possible. The new owner is named (normally the backup) and a new backup is chosen |
| 2 | The outgoing owner runs the `handover-notes` skill for each module → `docs/handover/<year>-<module>.md` |
| 3 | Pair sessions: outgoing and incoming owner do one release together |
| 4 | **Access change**: the new owner gets access; access the outgoing owner no longer needs is removed; shared secrets they held are rotated |
| 5 | Module READMEs, `CODEOWNERS` and the seat table in [22 §2](22-modular-development-guide.md#2-the-four-seats) are updated in the same PR |

An outgoing owner who stays on as an alumni advisor keeps read access.

**Do not change** core accounts or the tech lead in the last 10 days before 1 Ramadan, unless there is no other way.

### 3.2 Yearly review (Sha'ban)

Sha'ban is the last month before each new batch (1 Ramadan). The team uses it for a **check, not a rotation**. Everyone keeps their seat unless they choose otherwise.

| Week | Activity |
|---|---|
| Week 1 | Each seat holder and backup, alumni included, confirms that they are continuing. Anyone stepping down starts the steps in §3.1 |
| Week 2 | Every module, account and process is checked for a named owner **and** a backup; gaps are filled, first from the learners |
| Week 3 | **Access review**: remove access no longer needed, rotate secrets (Razorpay webhook secret, API keys, WhatsApp token), update password-manager collections |
| Week 3 | Update `CLAUDE.md`, module READMEs, these docs; retrospective of the year |
| Week 4 | Code freeze for the new batch launch; on-call rota for Ramadan agreed |

## 4. Knowledge that must never live in one head

| Knowledge | Where it lives |
|---|---|
| Why things are built this way | ADRs (`docs/decisions/`) |
| How a module works and who owns it | Module `README.md` |
| How to run, deploy, restore | [18](18-environment-setup.md), [21](21-operations-and-support.md) runbooks |
| How the dev server is set up and moved | [`infra/dev-server/README.md`](../infra/dev-server/README.md); it must be possible to move it to another computer whenever its owner is away for long or leaves |
| Passwords, keys, recovery codes | ADSA password manager (organisation), never personal |
| Vendor contracts and billing | Finance module + shared drive owned by ADSA |
| Agent rules | `AGENTS.md` (imported by `CLAUDE.md`), `.agents/skills/` |
| Recorded training | Private "SUFFA Tech" course on the platform |

## 5. Maintenance calendar

| Frequency | Task | Owner |
|---|---|---|
| Daily | Check Sentry and uptime alerts; support tickets triage | On-duty developer |
| Weekly | Dependabot PRs; release (Fri evening / Sat morning) | Module owners / tech lead |
| Monthly | Dependency upgrade day; cost review (hosting, video, OTP); restore drill | Tech lead + Treasurer |
| Per phase | Retrospective; docs refresh; ADR review | Team |
| Yearly (Sha'ban) | Yearly review ([§3.2](#32-yearly-review-shaban)): seat holders and backups confirmed; secret rotation; access review; major framework upgrades; curriculum versioning for the new batch | Everyone |
| Yearly | Renew domain, Apple developer membership, WhatsApp templates review; review Tailscale members and move the dev server if its owner is stepping down | Tech lead |

## 6. Technical debt policy

- Every cycle reserves **~20% of time** for debt, upgrades and docs.
- Debt is tracked as issues with label `tech-debt` and a short "cost of not fixing".
- Major upgrades (Next.js, Fastify, Flutter, Node LTS) are done one per PR, with an ADR if behaviour changes.

## 7. If the team shrinks suddenly

1. Freeze feature work; only security fixes and content operations continue.
2. The platform keeps running on managed services without daily attention; the alumni on the team and the ADSA office hold access.
3. Bring in alumni volunteers through the contribution process ([09 §11](09-sdlc-and-workflow.md#11-contribution-by-outside-volunteers)).
