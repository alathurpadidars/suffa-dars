# SUFFA project plan

**This is the one plan for SUFFA.** Every chat about this project starts here, whether it's a person or an AI agent: what we are building now, by when, who owns what, and which GitHub issue to work on. If a piece of work is not on this plan (an issue in a milestone), it is not started. Ask the project lead to add it first.

Only the project lead changes this plan, through a pull request. Agents may propose a change, but never make one on their own. Where this plan and an older doc disagree, this plan wins; where it and the [decision log](decision-log.md) disagree, the decision log wins.

(A "plan" in [the glossary](glossary.md) also means a fee plan of 3, 6 or 12 months. This page is the *project* plan.)

## Where we are (17 Dec 2026)

**Phase 1, the local base, is done** (decision log D-13). On `main`: the API, the database with courses, subjects, lessons and fee plans, permissions and women's-track privacy, sign-in through the Firebase emulator, file storage and email, CI checks, and the [laptop set-up guide](run-on-your-laptop.md).

**Now: phase 2, web admissions, local first** (decision log D-25). The whole admission must work on our laptops first: a student signs up, fills in the profile, chooses a course and plan, pays with a Razorpay test card, sees "My course", and staff see it all in the super admin, in Malayalam and English. Until that works, nobody discusses hosting, staging or production (#22, #23 wait), even if 23 Dec slips.

## Dates (GitHub milestones)

| Milestone | Date | What is true on that day |
|---|---|---|
| [Admissions live](https://github.com/alathurpadidars/suffa-dars/milestone/1) | Wed 23 Dec 2026 | The website takes admissions: course pages, sign-up, course and fee-plan choice, payment with Razorpay or enrol by hand, "My course", and super admin users, enrolments, payments and audit log |
| [Core complete](https://github.com/alathurpadidars/suffa-dars/milestone/2) | Sat 23 Jan 2027 | Student dashboard, the rest of the super admin, and the Android app sent for Google Play review |
| [Code freeze](https://github.com/alathurpadidars/suffa-dars/milestone/3) | Thu 4 Feb 2027 | Only fixes from here on |
| Classes start | Mon 8 Feb 2027 (1 Ramadan 1448) | Lessons open |

## Who does what (lanes)

Decided by the project lead on 17 and 18 Dec 2026 (decision log D-18, D-22). Each lane owns folders; only `NavarMP` or `alathurpadidars` approves pull requests (D-30). The folders of each lane are listed in [`AGENTS.md`](../AGENTS.md#team-and-lanes).

| Lane | Owner | In short |
|---|---|---|
| 1 Platform | Muhammed Navar (`NavarMP`) | API set-up and `src/core`, `packages/db`, `packages/contracts`, `packages/config`, CI, environments, docs, agent instructions |
| 2 Sign-in and payments API | Muhammed Navar (`NavarMP`) | API modules `auth`, `users`, `audit`, `notifications`, `enrolments`, `payments` |
| 3 Learning API | Muhammed Navar (`NavarMP`) | API modules `courses`, `media`, `learning`, `doubts`, `content`; `packages/hijri` |
| 4 Website and student pages | Shanib (`shanibofficial`) | The website, sign-in, apply and student pages in `apps/web`; `packages/ui`; `design/` |
| 5 Android | Ramshad V (`rmshd`, leads), Atheeq Rahman (`atheeqrahmanr-blip`) | `apps/mobile` |
| 6 Super admin and web set-up | Ramshad V (`rmshd`) | The super admin (staff panel, where ustads also answer doubts) and the shared set-up of `apps/web` |
| 7 Quality and text | Muhammed Thoyyib (`muhammed-thoyyib`) | Malayalam and English screen text (`packages/i18n`), end-to-end tests, test lists, trying every pull request on a phone; syllabus data from the academic team |

**A feature is a chain of issues.** Sign-in, payment, the video and audio players and doubts are not one person's job. Each passes through the lanes in order: contract and API (Navar), then the screens (Shanib on the website, Ramshad in the super admin, Ramshad and Atheeq in the app), then Malayalam text and testing (Thoyyib). Each step is its own issue, and the screen work can start on sample data as soon as the contract is merged.

## Work for 23 Dec (milestone "Admissions live")

"Waits for" means: start after that issue is merged. Issues with nothing to wait for can start now.

| Issue | What | Owner | Waits for |
|---|---|---|---|
| [#20](https://github.com/alathurpadidars/suffa-dars/issues/20) | Outside accounts: Razorpay, address, Firebase, Resend, hosting, policies, course text, logo | Navar | Nothing (start today) |
| [#21](https://github.com/alathurpadidars/suffa-dars/issues/21) | Admissions contracts: profile, consent, enrolment, payment | Navar | Nothing |
| [#22](https://github.com/alathurpadidars/suffa-dars/issues/22) | Staging on the chosen host | Navar | The local finish line (D-25), then #20 (host chosen) |
| [#23](https://github.com/alathurpadidars/suffa-dars/issues/23) | Production, backups and alerts | Navar | #22 |
| [#24](https://github.com/alathurpadidars/suffa-dars/issues/24) | CODEOWNERS by lane | Navar | Nothing (done in the PR that added this plan) |
| [#25](https://github.com/alathurpadidars/suffa-dars/issues/25) | Test list for 22 Dec and go-live checklist | Navar | Nothing |
| [#126](https://github.com/alathurpadidars/suffa-dars/issues/126) | [Current project status and next-stage report](project-status/2026-12-19.md) | Navar | Nothing |
| [#128](https://github.com/alathurpadidars/suffa-dars/issues/128) | Navigation-only project Wiki; repository docs remain authoritative | Navar | Nothing |
| [#27](https://github.com/alathurpadidars/suffa-dars/issues/27) | Website sign-in: session cookie, CSRF, sign-out | Navar | #21 |
| [#28](https://github.com/alathurpadidars/suffa-dars/issues/28) | Sign in with an email code | Navar | #27 |
| [#29](https://github.com/alathurpadidars/suffa-dars/issues/29) | Profile and consent | Navar | #21 |
| [#30](https://github.com/alathurpadidars/suffa-dars/issues/30) | Enrolment: choose a course and fee plan | Navar | #29 |
| [#31](https://github.com/alathurpadidars/suffa-dars/issues/31) | Pay with Razorpay | Navar | #30, #20 (Razorpay) |
| [#32](https://github.com/alathurpadidars/suffa-dars/issues/32) | Enrol by hand (staff) | Navar | #30 |
| [#33](https://github.com/alathurpadidars/suffa-dars/issues/33) | Receipt and welcome emails | Navar | #31 |
| [#34](https://github.com/alathurpadidars/suffa-dars/issues/34) | Super admin read endpoints | Navar | #30 |
| [#26](https://github.com/alathurpadidars/suffa-dars/issues/26) | Demo logo in one shared place | Shanib | Nothing |
| [#35](https://github.com/alathurpadidars/suffa-dars/issues/35) | Website pages | Ramshad (moved from Shanib by the project lead on 18 Dec; Shanib reviews, as lane 4's folders) | Nothing |
| [#36](https://github.com/alathurpadidars/suffa-dars/issues/36) | Sign-up and sign-in screens | Shanib | #27, #28, #29 |
| [#37](https://github.com/alathurpadidars/suffa-dars/issues/37) | Apply: choose, pay, result | Shanib | #30, #31 |
| [#38](https://github.com/alathurpadidars/suffa-dars/issues/38) | "My course" page | Shanib | #30 |
| [#39](https://github.com/alathurpadidars/suffa-dars/issues/39) | Super admin screens | Ramshad | #34, #32 |
| [#40](https://github.com/alathurpadidars/suffa-dars/issues/40) | Website from sample data to the real API | Navar (D-23; Ramshad reviews `apps/web/lib/api`) | #21 |
| [#41](https://github.com/alathurpadidars/suffa-dars/issues/41) | Malayalam text for every admissions screen | Thoyyib | #35–#38 |
| [#72](https://github.com/alathurpadidars/suffa-dars/issues/72) | Confirm a test payment on your laptop (`pnpm pay:confirm`) | Navar | Nothing |
| [#73](https://github.com/alathurpadidars/suffa-dars/issues/73) | One-minute admission check on your laptop (`pnpm check:admissions`) | Navar | #72 |
| [#74](https://github.com/alathurpadidars/suffa-dars/issues/74) | Demo data for every admissions screen | Navar | Nothing |
| [#81](https://github.com/alathurpadidars/suffa-dars/issues/81) | The project's memory in the repository: `docs/memory/`, the rule in `AGENTS.md`, the `record-memory` skill (D-27) | Navar | Nothing |

**If something is late:**

| If… | Then… |
|---|---|
| Razorpay is not active by Tue 22 Dec | Students register and choose a plan; staff enrol them by hand (#32) after a bank transfer or UPI payment to ADSA, each with a reason; Razorpay is switched on when ready |
| SMS codes are not ready | Google and email codes only on 23 Dec |
| The email domain is not verified | SMS and Google only; receipts show on "My course" and are emailed later |
| A pull request is not reviewed in time | It waits. Nothing reaches production without review |

## Shared dev app (milestone "Admissions live")

Added by the project lead on 18 Dec 2026 (decision log D-31). One always-running copy of the website and API on the dev server, for everyone to open over Tailscale. It runs `main` on the shared database; developers still run their own branch on their laptop. It is not staging or production (D-25 still holds).

| Issue | What | Owner | Waits for |
|---|---|---|---|
| [#111](https://github.com/alathurpadidars/suffa-dars/issues/111) | Website, API and sign-in emulator always running in Docker on the dev server, images built by GitHub Actions | Navar (Ramshad reviews the `apps/web` set-up) | Nothing |
| [#112](https://github.com/alathurpadidars/suffa-dars/issues/112) | `pnpm shared:status`, `restart`, `update` and `logs` from any laptop over Tailscale | Navar | #111; the dev server's owner turns on OpenSSH Server once |

## Docs clean-up (milestone "Admissions live")

Several docs still describe decisions that have since changed (Better Auth, Vercel, the ₹1,500 fee, four seats), and agents read them. These three issues make the docs match the [decision log](decision-log.md). They only change wording, so each review is quick. Nothing waits for them, and they wait for nothing except where shown.

| Issue | What | Owner | Waits for |
|---|---|---|---|
| [#47](https://github.com/alathurpadidars/suffa-dars/issues/47) | Delete the 4 replaced docs (`00`, `08`, `10`, `23`) and shrink `09`, `18` and `22` | Atheeq | Nothing |
| [#48](https://github.com/alathurpadidars/suffa-dars/issues/48) | Sign-in, hosting and money docs match the decision log; ADR 0015 (Firebase for all sign-in) | Thoyyib | Nothing |
| [#49](https://github.com/alathurpadidars/suffa-dars/issues/49) | Remove seats, Bunny, buy-on-web and paid Tahseen from the remaining docs | Shanib | #47 |

Not now: moving the docs into new folders. It would break every link and isn't worth it before 23 Dec.

## Audit fixes: one source for every piece of data

Added by the project lead on 18 Dec 2026, after a code audit. All checks pass, but the website still has an older sample-data layer that calls API endpoints that don't exist (`/v1/me`, `/v1/admin/students` and others), and its sample courses don't match the database seed. With the real API, sign-in state, apply, receipts and the staff pages would fail. The first two are in "Admissions live", because the laptop admission runs through them; the rest are in "Core complete".

| Issue | What | Owner | Waits for |
|---|---|---|---|
| [#97](https://github.com/alathurpadidars/suffa-dars/issues/97) | Website student side on the real API only: sign-in state, apply, receipts | Navar (Shanib reviews the screens) | Nothing |
| [#98](https://github.com/alathurpadidars/suffa-dars/issues/98) | One catalogue: sample data matches the seed, and tests that catch drift | Navar (Thoyyib reviews e2e) | Nothing |
| [#39](https://github.com/alathurpadidars/suffa-dars/issues/39) | Admin screens use `staff.ts` only; the old admin client is deleted ([added to #39](https://github.com/alathurpadidars/suffa-dars/issues/39#issuecomment-7836493279)) | Ramshad | As #39 |
| [#99](https://github.com/alathurpadidars/suffa-dars/issues/99) | Home page fees, subjects and first class day from the API | Shanib | #98 |
| [#100](https://github.com/alathurpadidars/suffa-dars/issues/100) | Contracts clean-up: one list of statuses, permission codes and money format | Navar | #97, #39 |
| [#101](https://github.com/alathurpadidars/suffa-dars/issues/101) | Colours from design tokens, and one copy of small shared pieces | Shanib | #99 |

## Work for 23 Jan (milestone "Core complete")

| Issue | What | Owner |
|---|---|---|
| [#42](https://github.com/alathurpadidars/suffa-dars/issues/42) | Android app: Flutter project, theme, navigation | Ramshad |
| [#43](https://github.com/alathurpadidars/suffa-dars/issues/43) | Android app: splash, language choice, sign-in | Ramshad |

**Learning API (Navar, lanes 1 and 3).** Added on 18 Dec, because the admissions API is done: the project lead chose on a decision card to start it now, on laptops only (D-25), while the admission screens are finished. Each step's screens follow as their own issues.

| Issue | What | Owner | Waits for |
|---|---|---|---|
| [#90](https://github.com/alathurpadidars/suffa-dars/issues/90) | Learning contracts: lessons, lesson schedule, playback, progress, recordings, subject chats | Navar | Nothing |
| [#91](https://github.com/alathurpadidars/suffa-dars/issues/91) | Lesson recordings: upload, ready only from a verified webhook, a laptop provider with no Cloudflare account | Navar | #90 |
| [#92](https://github.com/alathurpadidars/suffa-dars/issues/92) | Lessons for students: my learning, one lesson and its playback, the lesson schedule | Navar | #90, #91 |
| [#93](https://github.com/alathurpadidars/suffa-dars/issues/93) | Lesson progress: resume, mark as watched | Navar | #92 |
| [#94](https://github.com/alathurpadidars/suffa-dars/issues/94) | Subject chats: students ask, ustads answer, by batch and track (D-06) | Navar | #90 |
| [#95](https://github.com/alathurpadidars/suffa-dars/issues/95) | Demo lessons, recordings and chats, and `pnpm check:learning` | Navar | #92, #93, #94 |

Atheeq joins the Android app once #42 (the Flutter project) is merged; his screen issues are added then. The student dashboard screens, the lesson player screens, the subject chat screens and the rest of the super admin get their issues once the contracts (#90) are merged.

## Later: the iPhone app

Decided by the project lead on 18 Dec 2026 (decision log D-26). The iPhone app is **the same Flutter app** as the Android app (`apps/mobile`): one code, built twice. It is not part of the 8 Feb launch; until it is out, iPhone users use the website. **Navar** builds and releases it on his MacBook **after the Android app is sent for Google Play review**, so it never slows the launch. Ramshad reviews changes in `apps/mobile`, as for any change to lane 5's folder.

**Now, so the iPhone version stays easy.** Most of the work of an iPhone app disappears if the Flutter project never stops building for iPhone:

| What | Owner | When |
|---|---|---|
| [#42](https://github.com/alathurpadidars/suffa-dars/issues/42) keeps the iPhone side working: the Flutter project keeps its `ios/` folder, every package added must support iPhone as well as Android, and the CI job also builds the iPhone version without signing (`flutter build ios --no-codesign` on GitHub's macOS machines, free for a public repository) | Ramshad (#42) | With #42 |
| ADSA's Apple developer account (organisation), started early because Apple's checks take weeks: the same D-U-N-S number as Google Play, and an email address on ADSA's own domain ([guide 26](26-app-store.md)). The fee is US$99 a year: Apple's fee waiver does not apply to an app that sells plans (D-26) | Navar | Once the D-U-N-S number and the domain email exist. Pay only when the iPhone work starts |

**After the Android app is in review (from 23 Jan),** the iPhone work becomes these issues, all Navar's, in a new milestone "iPhone app". The date is `TODO(lead)`.

| Step | What | Waits for |
|---|---|---|
| 1 | Set up the Mac: Xcode, the iPhone simulator, signing with ADSA's Apple account; the app opens on an iPhone | #42, the Apple account |
| 2 | Firebase on iPhone: sign-in codes and push notifications (an Apple push key uploaded to Firebase) | Step 1 |
| 3 | Sign in with Apple. Apple requires it because the app offers Google sign-in (App Review rule 4.8). Firebase supports it, so it is mostly app work | Step 1, the Android sign-in (#43) |
| 4 | Paying on iPhone with Apple in-app purchase, the same plans as Google Play billing on Android (D-03). The API trusts only Apple's signed server notifications (hard rule 5) | The Android payment issue |
| 5 | Try every screen on an iPhone in Malayalam and English, and fix what looks or works differently | Steps 2 to 4 |
| 6 | App Store listing, privacy details, a demo sign-in for Apple's reviewers, TestFlight testers, then App Review. A CI job builds and uploads the App Store version on GitHub's macOS machines, so a release never depends on one laptop | Step 5 |

**Which Mac.** Until April 2027 Apple accepts apps built with Xcode 26, which still runs on Intel Macs. From April 2027 it accepts only apps built with Xcode 27, which runs only on Macs with an Apple chip (M1 or newer). On an Intel MacBook the plan still works: write and test the app on the Mac with Xcode 26, and let the CI job of step 6 build the App Store versions on GitHub's Apple-chip macOS machines. An Apple-chip Mac later makes this simpler. Details: [guide 26 §6](26-app-store.md#6-building-for-iphone--after-the-android-app-is-in-review).

## How milestones and issues work

- An **issue** is one task on GitHub, with a number like #27. It says what to build in plain words, how we know it's done (the tick boxes), which folder it touches, and which issues it waits for. Each issue has **one owner** (the "Assignee"), so two people never build the same thing.
- A **milestone** is a deadline that groups issues, like "Admissions live (23 Dec)". Its page shows how many of its issues are closed, so everyone sees how close we are.
- **Labels** sort the issues: `lane:…` (whose area), `type:feature` or `type:chore`, `size:S/M/L` (under a day, one to two days, more), `needs-lead` or `needs-academic` (waiting for a fact or text), and `blocked` (waiting for another issue).
- An issue **closes by itself** when the pull request that says `Closes #27` is merged.

## How work flows

1. Pick your next issue from the tables above: yours, and with nothing to wait for.
2. Start a new chat with the agent: "I am [name]. I want to work on issue #[number]." ([working with AI](working-with-ai.md))
3. The agent makes a branch, writes the code and tests. Whenever you stop, it uploads the branch and leaves a **"📌 Where I stopped"** comment on the issue, so the next chat, in any agent, app or computer, carries on from your name alone. When the work is done, it opens a pull request that starts with "In plain words" and `Closes #[number]`.
4. The project lead (or the lane's reviewer) reads it, approves it, and clicks **Squash and merge**. Agents never merge.
5. The issue closes, and the next issue that waited for it can start.

## Every chat follows this plan

- **Agents:** read this page first (`AGENTS.md` says so). Work only on an issue in this plan that is assigned to the person you are working with. If they ask for something that is not here, say so and suggest they ask the project lead to add it.
- **People:** if you have an idea or find a new task, tell the project lead. They add an issue and put it here.
