# Decision log

What the project lead has decided, newest last, in plain words. **Where any other document in this repository disagrees with this log, this log wins** until that document is updated. Bigger technical decisions also get an ADR in [`decisions/`](decisions/); this log links to it.

Each entry says what was decided, where the project lead said it, and which documents are now out of date. An entry marked *reading* is how the team understood a short answer; correct it in a PR if it is wrong.

| # | Date | Decision |
|---|---|---|
| D-01 | 17 Dec 2026 | **The UI design is final.** Figma "SUFFA App UI V12" and `design/prototypes/` (website, mobile app, super admin) win where they differ from the academic PDFs, the docs or the code |
| D-02 | 17 Dec 2026 | **Courses.** The paid courses are the Men's course (1 year) and the Women's course (2 years), each with two subjects: Fiqh (*Kitab al-Mutafarrid*) and Tasawwuf (*al-Arba'in al-Nawawiyya*). A student chooses one or both (the *package*). **Tahseen al-Qira'ah** is a free course (video) and **Qasas al-Nabiyyin** is a free audiobook |
| D-03 | 17 Dec 2026 | **Payments.** The website takes payments with Razorpay. The Android app sells plans with **Google Play billing**. Still open: whether the app price is the same as the website's, and whether plans renew automatically or are paid each time. ADR 0018 to follow |
| D-04 | 17 Dec 2026 | **Fees,** per course and the same whatever subjects are chosen: ₹500 every 3 months; ₹899 every 6 months (shown against ₹1,000); ₹1,699 for the full year (shown against ₹2,000). In paise: 50000, 89900, 169900. Tax treatment is not decided (`TODO(lead)`, needs the CA) |
| D-05 | 17 Dec 2026 | **No live classes in the first phase.** The launch has recorded lessons only; live classes (LiveKit) come in a later phase, even though V12 shows them |
| D-06 | 17 Dec 2026 | **Doubts are public.** *Reading:* each subject's chat with its ustad is shared by the students of the same batch and track, and women's chats are seen only by women students and permitted staff. The V12 chat screens stay |
| D-07 | 17 Dec 2026 | **Admissions open on the website on Wed 23 Dec 2026,** even if store review delays the apps. Classes start on 1 Ramadan 1448 (about 8 Feb 2027) |
| D-08 | 17 Dec 2026 | **Firebase Authentication for all sign-in** (SMS, Google, email code; WhatsApp code later). The API checks the Firebase token; roles and permissions stay in our database. On the web the API sets a Firebase **session cookie** (`httpOnly`, `Secure`, `SameSite=Lax`) and checks a **CSRF token** and the `Origin` header on every change; the Android app sends the ID token as `Authorization: Bearer`. Development uses the Firebase Auth emulator. Replaces Better Auth (ADR 0005). ADR 0015 to follow |
| D-09 | 17 Dec 2026 | **No second sign-in step for staff.** Staff sessions are shorter and every staff action is in the audit log |
| D-10 | 17 Dec 2026 | **The team is five developers, including the project lead,** who has 2–3 hours a day to assign work and review. Work is split into five lanes (see `AGENTS.md`), replacing the four seats of `docs/22` |
| D-11 | 17 Dec 2026 | **The shared dev server `ramshad-pc` stays.** PostgreSQL, MinIO and Mailpit run there, reached over Tailscale, with one database and bucket per developer, named after the developer (not Docker on each laptop) |
| D-12 | 17 Dec 2026 | **Not Vercel.** The staging and production hosts are chosen together after the local base is ready. Until then, add no host-specific settings. ADR 0007 is reopened |
| D-13 | 17 Dec 2026 | **Phase 1 is the base in the local environment:** backend, database and API running on each laptop against the dev server. The admissions features follow in phase 2 |
| D-14 | 17 Dec 2026 | **The project lead does the initial set-up** (backend, API, database, storage, instructions, docs, workflow), with Claude drafting the pull requests for review. **Lanes 2, 3 and 5 are assigned after that set-up** |
| D-15 | 17 Dec 2026 | **Agent instructions and skills are written for this project,** for Claude, GPT (Codex) and Gemini: `AGENTS.md` is the one source, and skills live in `.agents/skills/` with a copy in `.claude/skills/` |
| D-16 | 17 Dec 2026 | **The academic PDFs are kept out of this public repository** (PR 9). The tables taken from them stay in `docs/academics/` |
| D-17 | 17 Dec 2026 | **A demo logo** is used everywhere until the final logo and brand guide are ready, kept in one place so the final logo replaces it in one step |
| D-18 | 17 Dec 2026 | **Lane owners:** the project lead (Muhammed Navar) takes lanes 1, 2 and 3 (platform, sign-in and payments API, learning API); Ramshad V takes lanes 4 and 5 (website and super admin, Android). Shanib, Atheeq Rahman and Muhammed Thoyyib have no lane yet. Completes D-14 |
| D-19 | 17 Dec 2026 | **One project plan, [`docs/project-plan.md`](project-plan.md), and every chat about this project follows it.** Work starts only from an issue in it; only the project lead changes it. The GitHub milestones and issues are its working copy |
| D-20 | 17 Dec 2026 | **Paid months count from the first class day.** A plan's months start on the batch's first class day (1 Ramadan), or on the day of payment for a student who pays after classes have started. So 3 months paid on 23 Dec 2026 cover lessons from about 8 Feb to about 8 May 2027. Chosen by the project lead in the admissions contracts work (#21) |
| D-21 | 18 Dec 2026 | **Agents chat in Malayalam** with every developer except the project lead, who gets English. Only the chat: code, commit messages, pull requests, issue notes and docs stay in English. A developer can ask for English (or Manglish) at any time. Rules in `AGENTS.md`, "Chat language" |
| D-22 | 18 Dec 2026 | **Lanes by dashboard.** Navar keeps lanes 1, 2 and 3. Lane 4, the website and student pages, `packages/ui` and `design/`: **Shanib**. Lane 5, Android: **Ramshad** (leads) with **Atheeq**. Lane 6, the super admin (also the staff panel where ustads answer doubts) and the shared web set-up: **Ramshad**. Lane 7, Malayalam and English text, end-to-end tests and test lists: **Thoyyib**. A feature (sign-in, payment, video and audio players, doubts) is a chain of issues across these lanes, not one person's job. #26 and #35–#38 move to Shanib, #41 to Thoyyib. Replaces lane 4 of D-18 and its "no lane yet" |
| D-23 | 18 Dec 2026 | **#40 moves to Navar.** Switching the website from sample data to the real API (`apps/web/lib/api`) is done by the API owner, so all backend, database and API work sits with Navar. The folder stays in lane 6, so Ramshad reviews the pull request; Ramshad keeps #39, which builds on it |
| D-24 | 18 Dec 2026 | **One shared development database.** Every developer's laptop uses the same database and bucket on the dev server (`suffa_shared`, settings file `shared.env`) instead of one each. Everyone sees the same test data. `pnpm db:reset` is refused on it (`packages/db/src/guard.ts`), and only `main`'s migrations are applied to it: new migrations come from lane 1 and are applied after they merge. The per-person databases stay on the server, unused. Replaces "one database per developer" in ADR 0010 and docs/22 |
| D-25 | 18 Dec 2026 | **Local first.** No discussion of hosting, staging or production until the whole admission works on our laptops (sign-up, profile, course and plan, Razorpay test payment, "My course", super admin, in Malayalam and English), even if the 23 Dec date slips. Staging (#22) and production (#23) wait for that. Tools that make the local run complete come first: #72, #73, #74 |
| D-26 | 18 Dec 2026 | **The iPhone app comes after the Android app.** It is the same Flutter app (`apps/mobile`), built and released by **Navar** on his MacBook once the Android app is sent for Google Play review; it is not part of the 8 Feb launch, and iPhone users use the website until then. Meanwhile the Flutter project must keep building for iPhone (#42), and ADSA's Apple developer account is started early. **iPhone users pay inside the app with Apple in-app purchase,** like Google Play billing on Android (D-03), chosen by the project lead on a decision card on 18 Dec. Apple keeps 15% under its Small Business Program, and Apple's fee waiver no longer applies (US$99 a year). D-03's open questions (same price as the website? renew automatically?) cover the iPhone too. Plan: [project plan, "Later: the iPhone app"](project-plan.md#later-the-iphone-app). Replaces "iOS in phase 4, once a Mac is available" in ADR 0009 |
| D-27 | 18 Dec 2026 | **The repository is the project's memory.** Every decision, process, lesson, account state and day-by-day action is written in the repository the same day, in [`docs/memory/`](memory/README.md) or this log, so every agent and person on any account knows it. An agent's own memory (Claude's project memory, Codex memory, old chats) is only a shortcut, and the repository wins. **Public repository only:** private facts (logins, phone numbers, emails, money, personal details) stay with the project lead and the password manager; the repository says "held by the project lead". Asked by the project lead in the project chat, approved on a decision card. Issue #81 |
| D-28 | 18 Dec 2026 | **One shared Tailscale login.** The team does not use one Tailscale user per person: the project's shared Tailscale login is signed in on every developer's device, so access to the dev server is controlled per device, not per person. Said by the project lead in the project chat. Replaces "invite each developer" in `infra/dev-server/README.md` §2.3 and ADR 0010 |
| D-29 | 18 Dec 2026 | **Doubt hours.** Students ask doubts in a subject chat only during its daily doubt hours, for example 9.00 to 10.00 PM India time; outside them they can read the chat but not ask. Said by the project lead in the thread on the learning API, answering the #90 question. Contract: `DoubtHours` in `packages/contracts/src/learning.ts` |
| D-30 | 18 Dec 2026 | **Only `NavarMP` or `alathurpadidars` approves pull requests.** The ruleset `main` requires a code owner's approval, and `CODEOWNERS` lists only the project lead (`NavarMP`) and the ADSA organisation account (`alathurpadidars`), for every path; one approval from either is enough. Reasons given by the project lead: this is an organisation's project and must keep working after him, and when he is not available, others with the organisation account can manage it. Other developers' approvals no longer count, and the team rule of two reviewers for sign-in, payments, permissions, women's-track, migrations and security is dropped. Lane owners may still be asked to look at a PR in their folders. Asked by the project lead in the project chat. Replaces the lane lines in `CODEOWNERS` (D-18, D-22) and D-23's "Ramshad reviews the pull request" |
| D-31 | 18 Dec 2026 | **A shared, always-running dev app on the dev server.** The website, API and Firebase Auth emulator run from `main` in Docker on the dev server, next to the shared database (D-24), for the team to open over Tailscale. Images are built by GitHub Actions, because the dev server has too little free memory to build. The project lead can check, restart and update it from his laptop. Developers still run their own branch on their laptop, and it is not staging or production (D-25 still holds). Chosen by the project lead on a decision card over "Navar's MacBook" and "wait until local works". Issues #111, #112 |

## Waiting for the lead

Choices an agent made while building, so work could go on, that the project lead has not confirmed yet. Each stays as built until the project lead says otherwise. To confirm one, move it to the table above as a D- row; to change it, open an issue. Collected on 18 Dec 2026 from the pull requests that made them.

| Choice | Made in | What was built |
|---|---|---|
| Profile fields | #21 (PR 46) | The V12 form (name, gender, place, state, district) plus country and WhatsApp number; only name, gender and country are required |
| Gender is locked after the profile is saved | #21 (PR 46) | A student cannot change it; staff correct it |
| Consent | #21 (PR 46) | Only the privacy policy; its version is the policy's date |
| Free courses need no enrolment | #21 (PR 46) | Tahseen and Qasas have no enrolment or payment |
| Receipt numbers | #31 | `SUFFA-2026-27-00001` style, one series per financial year. `TODO(lead)`: check with the CA |
| Renewals and refunds | #31 | Not built yet |
| Staff list of people | #34 | `/v1/admin/users` (all people), not a students-only list |
| The audit log records a track | #34 | Each audit line keeps the track (men or women) of the student it is about, so the women's-track rule applies to the log too |
| Events inside the API | #33 | A small in-API event bus until the worker (pg-boss) exists |
| Subjects and course codes | Phase 1 | Fiqh and Tasawwuf are shared by the men's and women's courses; course codes `men`, `women`, `tahseen`, `qasas` |
| Fee plan prices | Phase 1 | A price change retires the old plan and adds a new one, so paid enrolments keep their price |
| Seed data | Phase 1 | The seed never overwrites what staff changed |
| Settings and tests | Phase 1 | One `.env` at the repository root; tests use PGlite (an in-memory PostgreSQL) |
| Sign-in rate limit | Phase 1 | Kept in the API's memory for now. `TODO(lead)`: decide with hosting (trusted proxy, a PostgreSQL store) |
| Email sending domain | docs/24 | Proposed `suffa.alathurpadidars.in`, to be confirmed with Still needed row 8 |
| When lessons open | #90 | One by one, on each batch's timetable (a date and time per lesson, set by staff from the academic team's timetable), not all at once |
| Names in a shared subject chat | #90 | Students see the ustad's name and their own, and other students as "Student"; staff see every name |
| Chats for the free courses | #90 | Enrolled students also get a chat for Tahseen and Qasas (V12 lists four ustads), by track, with no batch |
| Lesson previews | #90 | Guests and students not enrolled get a 3-minute preview of lesson 1, played from a separate short clip so the preview never opens the whole lesson |
| Doubt hours: who sets them | #90 | Each subject chat has its own hours, set by staff with `curriculum.manage`; until set, students cannot ask. Ustads may answer outside the hours (D-29) |

## Still needed from the project lead

Facts only ADSA knows, and actions only ADSA can take. No default can supply them: until each arrives, leave a `TODO(lead): …` and carry on. Listed in the order they start to block work. Moved here from the old open-questions doc on 17 Dec 2026; the question IDs (Q3, H3 …) point into that list, which the [archived copy](https://github.com/alathurpadidars/suffa-dars/blob/78ee9d4676a6db91210afa1dccd055e1e7f326f0/docs/00-open-questions.md) keeps, with the defaults accepted on 11 Dec 2026.

| # | What is needed | Why a default cannot supply it | Needed by | Questions |
|---|---|---|---|---|
| 1 | ~~Names of the developers and their GitHub usernames~~ **Done:** five developers and their lanes (D-10, D-18; names in [`AGENTS.md`](../AGENTS.md#team-and-lanes)). Still open: lanes for Shanib, Atheeq Rahman and Muhammed Thoyyib, and the alumni mentor, if there is one | Reviews, `CODEOWNERS`, Tailscale invitations and personal databases are per person | This week | R1, Q8 |
| 2 | **Google Play Console account**: decided 16 Dec 2026 as an **organisation account in ADSA's name**. Still needed: ADSA's registration certificate and PAN, and the **D-U-N-S number** request | Only ADSA can apply for its D-U-N-S number (free through Apple's D-U-N-S tool, up to 5 business days) | D-U-N-S requested by 18 Dec 2026; checkpoint 2 Jan 2027. Step-by-step: [25](25-play-store.md) | H3 |
| 3 | **The registered body that collects the fees**: its name, PAN and bank account | Razorpay will not activate without them, and its checks take weeks. Meta's business verification for WhatsApp needs the same documents | Start now; active before admissions open (23 Dec 2026, D-07) | Q3 |
| 4 | **A Chartered Accountant's advice**: fees or donations, GST (including the tax on the fees, D-04), and payments from students abroad | These are legal questions. Until the advice arrives the plan is Indian payments first, international after approval | Before admissions open | K4, K5, K8 |
| 5 | **A password manager organisation and an ADSA-owned email** for every account, with two people holding recovery | Only the association can create and own these. Development secrets already exist on the dev server and need a safe home | Password manager this week; the rest before launch | I2, I3 |
| 6 | **From the academic team:** check the module tables in [`academics/`](academics/README.md) against the source files, or share the sources; later the kitabs for the women's second year | Academic content is never guessed or re-typed without checking ([`AGENTS.md`](../AGENTS.md#hard-rules) hard rule 1) | Module tables by ≈ 20 Dec, before the curriculum seed data is final; year 2 well before Ramadan 1449 | C13, C4 |
| 7 | ~~The fee amount~~ **Done:** D-04. Still open: its tax treatment (row 4) | | | Q2, K1 |
| 8 | **The domain**: the exact name, bought, and under ADSA's control. With it: the **subdomain that sends email**, the support email address and a mailbox for DMARC reports ([24 §5](24-email.md#5-the-sending-domain-and-its-dns-records)) | Needed for production, for sending email, and for the business verifications. Email sign-in can be built against Mailpit meanwhile, but no real email can be sent until a sending domain is verified in Resend | This month | Q9 |
| 9 | **Confirmation of the money** | The plan as it now stands costs about **₹5.24 lakh in year 1** and **₹14,000–25,000 a month** in production ([07](07-finance.md)) | Before the production accounts are opened | Q7, O2 |
| 10 | **Policies reviewed by an advocate**, the **grievance officer's** name and contact, and each teacher's signed **content licence** | Razorpay requires the three policies on the site; the others need real people and signatures | Before admissions open | L1, L2, L3 |
| 11 | Later: committee members' names, the list of existing social channels, the logo (a demo logo is used until then, D-17) | Real-world facts and artwork | Before the module that uses each | A4, M1, G6 |

**Last chance to change:** the Android application ID is `in.alathurpadidars.suffa` (R5). It becomes **permanent** at the first upload to Google Play. If another ID is wanted, say so before then.

## Documents now out of date

Fix each one in a small PR, and remove its line here when it is done.

| Document | Out of date because of |
|---|---|
| `docs/07-finance.md` §7–8 (budget and break-even still use the ₹1,500 yearly fee; §5 and the price table are done). `TODO(lead, K1)` | D-04 |
| `docs/14-mobile-app.md`, `docs/25-play-store.md` §11 (buy on the website only) | D-03 |
| `docs/16-academics.md` (Tahseen as a paid subject) | D-01, D-02 |
| `docs/22-modular-development-guide.md` (seat names left in its sections) | D-10 |
