# 01 · Project Overview

## 1. The problem

Thousands of Malayali Muslims want to study the **classical dars kitabs** the way they are taught in a traditional Kerala dars: with an ustad, line by line, with sharh and adab. Most cannot, because of:

- **Work life** — long shifts, especially in the Gulf.
- **Living abroad** — no dars nearby in the UAE, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain, Europe, North America, Malaysia…
- **Age and family duties** — too late to join a residential dars.
- **Women** — few accessible dars-style programmes with reliable asatid.

Existing online options are mostly scattered YouTube lectures or WhatsApp groups with no structure, no syllabus, no assessment and no connection to a recognised dars.

## 2. Vision and mission

> **Vision:** Every Malayali who wants to study the dars kitabs can learn them from recognised asatid, wherever they live.
>
> **Mission:** Deliver structured, authentic, affordable dars courses from Alathurpadi Dars online, through recorded and live classes, notes, doubt clearing and assessment — and build a platform that students of the dars can run and improve for generations.

> 🟡 **Assumption** ([A1](00-open-questions.md#a-vision-organisation-and-governance)): wording to be confirmed by the committee.

## 3. Who runs it

| Body | Role |
|---|---|
| **Alathurpadi Dars** (Melmuri, Malappuram) | The parent institution; source of asatid, academic authority |
| **ADSA** — Alathurpadi Dars Students Association | Owner and operator of SUFFA Online Dars; students build and run it |
| **Samastha Kerala Jam'iyyat al-Ulama** | Religious and scholarly reference; curriculum follows its tradition |

> 🟡 **Assumption** ([A3](00-open-questions.md#a-vision-organisation-and-governance), [Q3](00-open-questions.md)): ADSA owns the code and runs operations; content copyright stays with the dars/teachers. Legal entity for payments still to be confirmed.

## 4. Scope

### In scope (the platform)

- Public website: about, courses, teachers, schedule, admissions, FAQ, policies.
- Student accounts, admission, payment, enrolment (men's and women's tracks).
- **Recorded classes** (main mode) and **live classes**, with recordings.
- Documents and notes per lesson; kitab PDFs where licensed.
- **Doubt clearing** per lesson and in live doubt sessions.
- Quizzes, exams, attendance, progress, certificates.
- Teacher portal, academic management, media upload pipeline.
- Admin and super-admin consoles; finance (income, expense, payouts, reports).
- Notifications (email, push, later WhatsApp).
- Android and iOS app (Flutter).

### Out of scope (for now)

- Fatwa / question-answering service for the public.
- Marketplace for other institutions to sell their own courses.
- Physical book sales and shipping.
- Kids' madrasa curriculum (could be a later product).

## 5. Academic offering (from the course-structure PDF)

| Track | Duration | Hijri dates | Gregorian (≈) | Subjects |
|---|---|---|---|---|
| **Men** (للرجال) | 1 year | 1 Ramadan 1448 → 20 Sha'ban 1449 | 8 Feb 2027 → 17 Jan 2028 | Fiqh · Tasawwuf · Tahseen al-Qira'ah |
| **Women** (للنساء), year 1 | 2 years | 1 Ramadan 1448 → 20 Sha'ban 1450 | 8 Feb 2027 → 5 Jan 2029 | Fiqh · Tasawwuf · Tahseen al-Qira'ah |
| **Women**, year 2 | | | | Selected Surahs · Selected Hadiths · Masa'il al-Nisa |

Each subject has **30 classes** (28 teaching modules + 2 revision) of 20–30 minutes, plus **10 special classes** per year, for **100 classes per year**. Details in [16-academics](16-academics.md) and [`academics/`](academics/).

## 6. Stakeholders

| Stakeholder | Interest | How they are involved |
|---|---|---|
| Students (men, women, worldwide) | Learn authentically, flexibly, affordably | Users; feedback surveys |
| Asatid (teachers) | Teach well with little technical burden | Teacher portal; recording sessions |
| Guest teachers (other dars, colleges) | Occasional special classes | Guest access |
| Academic Committee | Curriculum quality, teacher approval | Approves content and results |
| ADSA Executive | Mission, money, reputation | Approves budget, fees, policies |
| Student developers (current, future, and alumni who continue) | Learn, contribute, keep the work easy to pass on | Build and maintain |
| Media team | Record and publish lessons | Media pipeline |
| Finance team | Transparent accounts | Finance module |
| Dars management, Samastha | Authenticity, name of the institution | Reviews, approvals |
| Sponsors / donors | Impact | Sponsor-a-student, reports |

## 7. Governance

```mermaid
flowchart TB
  DM[Alathurpadi Dars management] --> EX[ADSA Executive Committee]
  EX --> AC[Academic Committee]
  EX --> TC[Technical Committee]
  EX --> FC[Finance Committee]
  EX --> MC[Media & Marketing Committee]
  AC --> T[Asatid / Teachers]
  AC --> AM[Academic Managers & Coordinators]
  TC --> DEV[Student developers]
  TC --> SA[Super Admins]
  FC --> FIN[Finance officers]
  MC --> MED[Media team]
  MC --> MKT[Marketing team]
```

> 🟡 **Assumption** ([A4](00-open-questions.md#a-vision-organisation-and-governance), [Q12](00-open-questions.md)): five committees, members renewed each academic year (handover in Sha'ban).

**Decision rights (RACI-lite):**

| Decision | Decides | Consulted | Informed |
|---|---|---|---|
| Curriculum, kitabs, teachers | Academic Committee | Dars management | Everyone |
| Fees, discounts, refunds | ADSA Executive | Finance, Academic | Students |
| Budget and spending > ₹10,000 | ADSA Executive | Finance | Committee |
| Technology choices (ADRs) | Technical Committee | Super Admin, mentor | Executive |
| Releases to production | Technical lead | Module owners | Support team |
| Marketing campaigns | Media & Marketing | Executive | — |

## 8. Success metrics (year 1)

| Area | Metric | Target (🟡 assumption, [Q4](00-open-questions.md)) |
|---|---|---|
| Reach | Enrolled students in batch 1 | 300 |
| Reach | Countries represented | 10+ |
| Learning | Students completing ≥ 75% of modules | 60% |
| Learning | Students passing final assessment | 50% of enrolled |
| Engagement | Weekly active students | 70% of enrolled |
| Support | Doubts answered within 72 h | 90% |
| Quality | Student satisfaction (survey, 1–5) | ≥ 4.2 |
| Money | Fee collection vs budget | ≥ 100% of running costs |
| Tech | Uptime | ≥ 99.5% |
| Sustainability | Modules with an owner **and** backup owner | 100% |

## 9. Guiding principles

1. **Authenticity first.** Content comes from approved asatid. The platform (and any AI tool) never generates religious rulings or teaching content.
2. **Simple for everyone, powerful underneath.** Any age, any background, Malayalam-only speakers, people new to smartphones, women, senior teachers: all must manage without help. Power features stay one tap away and never get in the way ([11 §11](11-ui-ux.md#11-design-for-everyone)).
3. **Low data, low cost.** Audio-only options, adaptive video, small app.
4. **Privacy and modesty.** Gender-separated tracks, no student video, careful handling of women's data.
5. **Boring, well-known technology.** Chosen so that the next student generation can learn and maintain it.
6. **Modular.** Every feature is a module with an owner, docs and tests; one module can be rewritten without breaking others.
7. **Documented decisions.** If it is not written down, it did not happen.
8. **Everything inside SUFFA** (decided). Students never need Zoom, YouTube, Google Forms or WhatsApp groups to study. If a feature is not ready, it comes later, not through an outside tool.

## 10. Risks (top 10)

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Platform not ready for 1 Ramadan 1448 | High | High | Lean MVP; cut scope, never outside tools; **Plan B** ([08](08-timeline-and-roadmap.md#3-plan-b)) |
| R2 | A developer becomes unavailable (exams, illness, work after graduation) | High | High | Owner + backup per module, docs, small PRs; developers may keep their seat as alumni |
| R3 | Razorpay activation delayed (entity/KYC) | Medium | High | Start KYC now; payment pages as fallback |
| R4 | Video costs grow faster than fees | Medium | Medium | Cloudflare Stream is billed per minute watched: no preloading, monthly cost review against fees, cost alerts; provider can be swapped behind `VideoProvider` |
| R5 | Paid lessons pirated / shared | Medium | Low–Med | Signed URLs, name watermark, per-device limits |
| R6 | Teachers find tools too hard | Medium | High | Media team does uploads and sets up live; one-button "Go live" |
| R7 | Account credentials owned by one student | Medium | High | ADSA-owned accounts, password manager, 2 trustees |
| R8 | Data leak (women's data especially) | Low | High | Least privilege, audit log, encryption, DPDP practices |
| R9 | Content/fiqh disputes from misunderstood answers | Low | Medium | Doubts answered only by approved teachers; context labels |
| R10 | Scope creep | High | Medium | Roadmap phases; Must/Should/Could; committee sign-off |
| R11 | Google Play account or review delays the Android launch | Medium | High | Open Play Console this week; closed test from ≈ 20 Jan; submit ≈ 25 Jan; web/PWA works meanwhile |
