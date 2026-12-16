# 08 · Timeline and Roadmap

Today: **Friday 11 Dec 2026 = 2 Rajab 1448**. First batch starts **1 Ramadan 1448 ≈ Monday 8 Feb 2027** → **about 8 weeks**.

> Gregorian dates for Hijri days are computed with the Umm al-Qura calendar; Kerala's moon sighting can differ by a day. The platform stores an admin override per month ([F1](00-open-questions.md#f-language-culture-and-religious-guidelines)).

> 🟡 **Assumption** ([Q1](00-open-questions.md)): lean MVP for 1 Ramadan; the rest arrives during the year.

> ✅ **Development started on 11 Dec 2026**, local-first ([ADR 0010](decisions/0010-local-first-development.md)), with four developers in four seats ([22](22-modular-development-guide.md)). What to do first: [23-start-here](23-start-here.md).

## 1. Phases at a glance

| Phase | Hijri | Gregorian (≈) | Goal |
|---|---|---|---|
| **P0 Foundation** | 2–8 Rajab 1448 | 11–17 Dec 2026 | Seats assigned, dev server ready, repo scaffold + CI, first schema and seed, Flutter scaffold, slow approvals started |
| **P1 MVP** | 9 Rajab – 29 Sha'ban 1448 | 18 Dec 2026 – 7 Feb 2027 | Admissions, payment, OTP sign-in, recorded lessons, notes, schedule, basic admin, **Android study app** ([ADR 0009](decisions/0009-android-app-at-launch.md)); cloud production switched on before admissions open |
| **🚀 Launch** | **1 Ramadan 1448** | **8 Feb 2027** | Batch 1448 (men + women) begins |
| **P2 Learning depth** | Ramadan – Shawwal 1448 | Feb – Apr 2027 | **In-app live classes (LiveKit)**, full doubt inbox, quizzes, attendance, teacher portal, push, instalments, refunds |
| **P3 Depth & finance** | Dhu al-Qa'dah 1448 – Safar 1449 | May – Aug 2027 | Offline downloads in app, finance module, final exams, notes/bookmarks |
| **P4 Completion** | Rabi' I – Sha'ban 1449 | Sep 2027 – Jan 2028 | Certificates, iOS app, women's year-2 content, next intake, **first yearly team review** |
| **Batch 1449** | 1 Ramadan 1449 | ≈ 28 Jan 2028 | Second intake; men's batch 1448 completes 20 Sha'ban 1449 (≈ 17 Jan 2028) |

## 2. MVP plan, week by week

```mermaid
gantt
  title SUFFA Online Dars — MVP to launch (four seats)
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  section Accounts and approvals
  Answer starred questions (Q1–Q12)                  :crit, d1, 2026-12-11, 6d
  Dev server ready (PostgreSQL, MinIO, Tailscale)    :crit, d0, 2026-12-11, 2d
  Cloudflare Stream dev account                      :d6, 2026-12-11, 3d
  Firebase project for real SMS tests (later)        :d8, 2026-12-24, 4d
  GitHub org, domain, password manager               :d2, 2026-12-12, 5d
  Razorpay KYC + international request               :crit, d3, 2026-12-12, 30d
  Meta Business verification + WhatsApp OTP template :crit, d4, 2026-12-12, 21d
  D-U-N-S for ADSA (Apple tool, ≤ 5 business days)   :crit, a0, 2026-12-17, 8d
  Play Console organisation account + verification   :crit, a0b, after a0, 4d
  Cloud production set up (Vercel, Railway, Neon, S3) :crit, d7, 2026-12-28, 10d
  section Design
  Brand basics + key screens                         :des, 2026-12-12, 12d
  section Seat A Platform
  Monorepo scaffold + CI + API core                  :crit, b1, 2026-12-11, 6d
  Auth (email OTP, Google, Firebase SMS exchange)    :crit, b2, 2026-12-18, 10d
  Users, roles, permissions                          :b2b, 2026-12-22, 8d
  WhatsApp OTP + profile completion + staff 2FA      :b2c, 2026-12-28, 8d
  Deploy pipeline, backups, monitoring               :b2d, 2027-01-01, 8d
  Admin users and roles, audit, hardening            :b6, 2027-01-08, 12d
  section Seat B Learning
  Schema v0 + curriculum seed from CSVs              :b3, 2026-12-11, 7d
  Curriculum + batches + Hijri schedule generator    :b3b, 2026-12-18, 10d
  Cloudflare Stream upload + signed playback         :crit, b7, 2026-12-26, 10d
  Lesson player + progress + notes PDF               :b7b, 2027-01-04, 10d
  My Courses + schedule + release job                :b8, 2027-01-11, 9d
  Minimal in-app doubts                              :b10, 2027-01-18, 5d
  section Seat C Admissions and money
  Web shell, i18n, design tokens, UI kit             :c0, 2026-12-11, 7d
  Public site + course pages + policies              :b4, 2026-12-18, 10d
  Application + Razorpay checkout + webhooks         :crit, b5, 2026-12-26, 12d
  Receipts + admin enrolments and payments           :b5b, 2027-01-04, 8d
  Email, WhatsApp and push notifications + PWA       :b9, 2027-01-11, 10d
  section Seat D Android app
  Flutter scaffold, theme, i18n, API client          :a1, 2026-12-11, 7d
  App sign-in (Firebase SMS OTP, WhatsApp, Google)   :crit, a2, 2026-12-18, 10d
  My Courses, lesson player, audio, notes            :crit, a3, 2026-12-28, 14d
  Schedule, push, ask a doubt, profile               :a4, 2027-01-11, 9d
  Testing with teachers + students (debug, then Play) :crit, a5, 2027-01-05, 25d
  Production review (managed publishing)             :crit, a7, 2027-02-01, 4d
  section Phase 2 (after launch)
  In-app live classes (LiveKit)                      :crit, l1, 2027-02-08, 18d
  section Content
  Record first 10 classes of each subject            :c1, 2026-12-28, 35d
  Upload + QA of first month                         :c2, 2027-01-25, 10d
  section Go-live
  Admissions open (≈ 1 Sha'ban)                      :milestone, m1, 2027-01-09, 0d
  Teacher & staff UAT                                :u1, 2027-01-25, 7d
  Security review, load test, backups drill          :u2, 2027-01-29, 6d
  Code freeze                                        :milestone, m2, 2027-02-04, 0d
  Launch — 1 Ramadan 1448                            :milestone, m3, 2027-02-08, 0d
```

The seat-by-seat weekly plan is in [22 §12](22-modular-development-guide.md#12-who-builds-what-week-by-week).

### Milestones and exit criteria

| Date (≈) | Hijri | Milestone | Done when… |
|---|---|---|---|
| 12 Dec 2026 | 3 Rajab | **Team can code** | Seats assigned; everyone on Tailscale with their own database on the dev server; scaffold PR open |
| 16 Dec 2026 | 7 Rajab | **Decisions frozen** | Defaults accepted on 11 Dec ([00](00-open-questions.md)); the facts in its "Still needed" rows 1–5 supplied; ADRs 0003 and 0005 accepted or changed by the tech lead |
| 17 Dec 2026 | 8 Rajab | **Foundation ready** | Scaffold merged, CI green, `pnpm dev` works for all four, curriculum seeded, Flutter app starts, accounts owned by ADSA |
| 8 Jan 2027 | 30 Rajab | **Production in the cloud** | Web, API, database and storage running on the production accounts; backups and monitoring on; live Razorpay keys |
| 9 Jan 2027 | 1 Sha'ban | **Admissions open** | Sign-up (SMS via Firebase, WhatsApp if Meta has approved, email, Google), course pages, payment & receipt work in production; policies live |
| 2 Jan 2027 | 24 Rajab | **D-U-N-S checkpoint** | ADSA's D-U-N-S number received, or chased and a decision taken on D&B's paid express service / plan B ([25 §12](25-play-store.md#12-dates-organisation-path)) |
| ≤ 25 Jan 2027 | ≤ 17 Sha'ban | **Play organisation account verified** | App created, closed test running; latest safe date for Android at launch |
| 1 Feb 2027 | 24 Sha'ban | **Android app submitted** | Release candidate in production review with managed publishing; published by hand on launch day |
| 25 Jan 2027 | 17 Sha'ban | **Feature complete (MVP)** | Lesson player, notes, schedule, admin, notifications done; UAT starts |
| 4 Feb 2027 | 27 Sha'ban | **Code freeze** | No open P1 bugs; restore drill passed; first month of lessons uploaded |
| 8 Feb 2027 | 1 Ramadan | **Launch** | First class delivered on web **and Android app**; support desk staffed |

## 3. Plan B

The project rule is **no outside tools for students** ([ADR 0006](decisions/0006-video-in-platform.md)), so Plan B **cuts scope or moves dates**, it never switches to Google Forms, YouTube or WhatsApp groups.

If on **1 Jan 2027** sign-up + payment is not on track for admissions on 9 Jan:

| Lever | What changes |
|---|---|
| **Admissions later** | Open admissions on 15–20 Sha'ban (≈ 23–28 Jan) instead of 1 Sha'ban; marketing runs a "pre-register your interest" page inside SUFFA (name + WhatsApp number only) |
| **Smaller MVP** | Drop from launch: coupons, scholarships UI (admin enrols free seats manually), receipts PDF (email receipt only), calendar export |
| **Staggered start** | Week 1 of Ramadan is open to all as a free preview inside SUFFA while payments finish; paid access from week 2 |
| **More hands** | Bring in 1–2 alumni developers for 4–6 weeks on the critical path (auth, checkout) |

Whatever is cut moves to P2; nothing is built twice.

## 4. Roadmap after launch

| Phase | Key deliverables (feature IDs in [03](03-features-and-services.md)) |
|---|---|
| **P2** Feb–Apr 2027 | **LIVE-02–08 + APP-05 (in-app live, web and Android)** · DOUBT-02–04, 06 · ASSESS-01 · PROG-02–03 · TEACH-02–03 · NOTIFY-02, 04–05 · PAY-05–06 · ENRL-06–07 · MEDIA-03, 05 · ADMIN-03 · SYS-05 |
| **P3** May–Aug 2027 | APP-03 (offline downloads) · LEARN-06–07, 09 · ASSESS-02–05 · FIN-01–05 · COMM-03 · SITE-07, 09 · CURR-05 · USER-05 · MEDIA-06 |
| **P4** Sep 2027–Jan 2028 | CERT-01–03 · SITE-10 · APP-04 (iOS) · AUTH-06 · CURR-06–07 · women's year-2 curriculum · ACAD-05 · batch 1449 setup · **handover #1** |
| **Later** | Guardian accounts, kitab reader, transcripts, viva booking, forum search, more courses |

## 5. Academic calendar overlay (batch 1448)

| Event | Hijri | Gregorian (≈) | Platform impact |
|---|---|---|---|
| Batch start | 1 Ramadan 1448 | 8 Feb 2027 | Launch; high load in first week |
| In-app live target | ≈ 15–20 Ramadan 1448 | ≈ 22–27 Feb 2027 | First live class inside SUFFA (latest: 1 Shawwal) |
| Laylat al-Qadr nights | 21–29 Ramadan | 28 Feb – 7 Mar 2027 | Consider lighter schedule / specials; no releases |
| Eid al-Fitr | 1 Shawwal 1448 | ≈ 9 Mar 2027 | Holiday week |
| Eid al-Adha | 10 Dhu al-Hijjah 1448 | ≈ 16 May 2027 | Holiday week |
| Hijri new year | 1 Muharram 1449 | ≈ 6 Jun 2027 | Receipt numbering if Hijri-based |
| Final exams (men) | Rajab–Sha'ban 1449 | Dec 2027 – Jan 2028 | Exams module must be ready by P3 end |
| Men's batch ends | 20 Sha'ban 1449 | ≈ 17 Jan 2028 | Results, certificates |
| Yearly team review | Sha'ban 1449 | ≈ 29 Dec 2027 – 27 Jan 2028 | Access review, secrets, owners and backups confirmed ([20](20-handover-and-maintenance.md#32-yearly-review-shaban)) |
| Batch 1449 starts | 1 Ramadan 1449 | ≈ 28 Jan 2028 | Second intake |
| Women's batch ends | 20 Sha'ban 1450 | ≈ 5 Jan 2029 | — |

## 6. Capacity reality check

✅ **Availability** ([N2](00-open-questions.md#n-team-development-process-handover), answered): evenings free, **Thursday noon → Saturday 9:30 AM** free apart from prayers and meals, plus 3 days' leave a month. Realistically ≈ 1.5 h × 4 evenings + ≈ 6 h in the weekend block ≈ **12 productive hours per developer per week**.

> 🟡 **Assumption** ([Q8](00-open-questions.md), [R1](00-open-questions.md#r-local-first-development-and-the-11-dec-evening-decisions)): the team is **four developers in total**: three on web and API (seats A, B, C) and one on the Android app (seat D). Starting on 11 Dec gives 8 weeks to code freeze: 3 × 12 h × 8 ≈ **288 hours** for web and API, and 12 h × 8 ≈ **96 hours** for the app.

Rough MVP estimate for web and API: auth with 4 methods (36 h; Firebase removes the SMS provider work), DB + seed (20 h), public site + course pages (30 h), checkout + webhooks + receipts (35 h), admin basics (30 h), media upload + player (25 h), schedule + my courses (25 h), notifications incl. WhatsApp + PWA (20 h), minimal in-app doubts (8 h), CI, dev server and cloud production set-up (22 h), testing & fixes (30 h) ≈ **281 h**. In-app live (≈ 50 h) is deliberately **not** in this list; it is phase 2.

**Android study app** ([ADR 0009](decisions/0009-android-app-at-launch.md)): scaffold, theme, i18n, generated API client (22 h), sign-in with OTP (16 h; Firebase handles the SMS flow), My Courses + lesson screens (30 h), HLS player with audio mode and resume (20 h), notes PDF (6 h), schedule (8 h), push (10 h), doubt box + profile (12 h), testing and Play release prep (22 h) ≈ **146 h**.

| | Needed | Available | Gap |
|---|---|---|---|
| Web + API (seats A, B, C) | ≈ 281 h | ≈ 288 h | Fits, with **no buffer** |
| Android app (seat D) | ≈ 146 h | ≈ 96 h | **≈ 50 h short** |

**This plan is tight.** To close the gap, pick from these now rather than in late January:

1. **A second Flutter developer**, even part-time, or an alumni developer for four weeks on the app.
2. **The monthly 3-day leave** used as a build sprint in December and January (≈ 15–20 h per developer each time).
3. **A smaller app at launch:** sign-in, My Courses, player, notes and schedule; push and "ask a doubt" follow two weeks after launch.
4. The web scope levers in [§3 Plan B](#3-plan-b).
5. AI coding agents with this repo's `CLAUDE.md` and skills ([10](10-ai-agent-setup.md)) for scaffolding, tests and boilerplate; every line still reviewed by a human.

Keep the critical path (auth → checkout → player) moving first, freeze API contracts early so web and app build in parallel ([22 §7](22-modular-development-guide.md#7-contract-first-how-four-people-work-in-parallel)), and use the Thursday–Saturday block for pairing. In-app live (≈ 50 h web + 30 h app) stays in phase 2.
