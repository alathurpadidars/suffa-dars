# 00 · Open Questions

> ☑️ **Defaults accepted (project lead, 11 Dec 2026):** "proceed with the default answers for the open questions". Every question below that had no answer of its own is now **decided at its Default**. The team builds on these as decisions, not guesses.
> A default can still be changed: reply in the thread with the question number and the new answer, e.g. `Q4: 500 students`. The docs that use it are then updated, and a big change gets an ADR in [`decisions/`](decisions/).
> In the other documents, 🟡 still marks a value that came from one of these defaults, so that it is easy to find if the answer changes.

**Status legend:** ✅ answered in the project lead's own words · ☑️ default accepted on 11 Dec 2026 (the Default column is the decision) · ⏳ default accepted, but a **fact or an action** is still needed that no default can supply ([list below](#-still-needed-from-the-project-lead))

> ✅ **Decided on the evening of 11 Dec 2026:** development is **local-first** on a shared dev server over Tailscale, with the cloud for production only ([ADR 0010](decisions/0010-local-first-development.md)); recorded video on **Cloudflare Stream** ([ADR 0011](decisions/0011-cloudflare-stream.md)); SMS codes through **Firebase** ([ADR 0012](decisions/0012-firebase-phone-otp.md)); TypeScript everywhere; four developers ([22](22-modular-development-guide.md)). Follow-up questions are in [section R](#r-local-first-development-and-the-11-dec-evening-decisions).

> ✅ **Project rule (decided 11 Dec 2026):** everything is built into the SUFFA web app and mobile app. Students never need Zoom, Meet, YouTube, Google Forms or WhatsApp groups. If a feature cannot be ready in time, it ships later instead of using an outside tool. ([ADR 0006](decisions/0006-video-in-platform.md))

---

## ⏳ Still needed from the project lead

Accepting the defaults settles the choices. These are different: each is a **fact only ADSA knows** or an **action only ADSA can take**. They are listed in the order they start to block work.

| # | What is needed | Why a default cannot supply it | Needed by | Questions |
|---|---|---|---|---|
| 1 | **Names of the four developers**, the seat each one takes, and their GitHub usernames; the alumni mentor, if there is one | Reviews, `CODEOWNERS`, Tailscale invitations and personal databases are per person. Until then work is assigned by seat letter | This week | R1, Q8 |
| 2 | **Google Play Console account**: decided 16 Dec 2026 as an **organisation account in ADSA's name**. Still needed: ADSA's registration certificate and PAN, and the **D-U-N-S number** request | Only ADSA can apply for its D-U-N-S number (free through Apple's D-U-N-S tool, up to 5 business days) | D-U-N-S requested by 18 Dec 2026; checkpoint 2 Jan 2027. Step-by-step: [25](25-play-store.md) | H3 |
| 3 | **The registered body that collects the fees**: its name, PAN and bank account | Razorpay will not activate without them, and its checks take weeks. Meta's business verification for WhatsApp needs the same documents | Start now; active before admissions open (≈ 9 Jan 2027) | Q3 |
| 4 | **A Chartered Accountant's advice**: fees or donations, GST, and payments from students abroad | These are legal questions. Until the advice arrives the plan is Indian payments first, international after approval | Before admissions open | K4, K5, K8 |
| 5 | **A password manager organisation and an ADSA-owned email** for every account, with two people holding recovery; later a GitHub organisation for the repository | Only the association can create and own these. Development secrets already exist on the dev server and need a safe home | Password manager this week; the rest before launch | I2, I3 |
| 6 | **From the academic team:** check the module tables in [`academics/`](academics/README.md) against the source files, or share the sources; later the kitabs for the women's second year | Academic content is never guessed or re-typed without checking ([`CLAUDE.md`](../CLAUDE.md) rule 1) | Module tables by ≈ 20 Dec, before the curriculum seed data is final; year 2 well before Ramadan 1449 | C13, C4 |
| 7 | **The fee amount** | The default settles the model (one fee per year per track, the same INR price worldwide, need-based free seats), not the number | Before the course pages are written, ≈ 26 Dec | Q2, K1 |
| 8 | **The domain**: the exact name, bought, and under ADSA's control. With it: the **subdomain that sends email**, the support email address and a mailbox for DMARC reports ([24 §5](24-email.md#5-the-sending-domain-and-its-dns-records)) | Needed for production, for sending email, and for the business verifications. Email sign-in can be built against Mailpit meanwhile, but no real email can be sent until a sending domain is verified in Resend | This month | Q9 |
| 9 | **Confirmation of the money** | The plan as it now stands costs about **₹5.24 lakh in year 1** and **₹14,000–25,000 a month** in production ([07](07-finance.md)). The default ranges (₹5,000–15,000 a month; ₹3–5 lakh a year) were written before Cloudflare Stream and Firebase were chosen, so the plan follows the newer estimate | Before the production accounts are opened, ≈ 1 Jan 2027 | Q7, O2 |
| 10 | **Policies reviewed by an advocate**, the **grievance officer's** name and contact, and each teacher's signed **content licence** | Razorpay requires the three policies on the site; the others need real people and signatures | Before admissions open | L1, L2, L3 |
| 11 | Later: committee members' names, the list of existing social channels, the logo | Real-world facts and artwork | Before the module that uses each | A4, M1, G6 |

**Last chance to change:** the Android application ID is now `in.alathurpadidars.suffa` ([R5](#r-local-first-development-and-the-11-dec-evening-decisions)). It becomes **permanent** at the first upload to Google Play (≈ 8 Jan 2027). If another ID is wanted, say so before then.

---

## ⭐ The 12 that matter most

These decide what can realistically be ready for **1 Ramadan 1448 (≈ 8 Feb 2027, about 8 weeks from today)**, the start date on the course-structure PDF.

| # | Question | Default (accepted 11 Dec 2026, unless marked ✅) |
|---|---|---|
| Q1 ☑️ | Must the **full platform** be live on 1 Ramadan 1448, or can the first batch start on a **lean MVP** (sign-up, payment, recorded lessons, PDFs) while the rest is built during the year? | Lean MVP for 1 Ramadan 1448; everything else in later phases. See [08-timeline](08-timeline-and-roadmap.md). |
| Q2 ⏳ | Is the **first batch paid or free**? If paid, what is the fee (India / abroad), and is it per year, per subject, or monthly? | Paid, one fee per year per track, with a "need-based free seat" option. Amount TBD. |
| Q3 ⏳ | Is **ADSA a registered legal body** (society / trust / Section 8 company) with its own **PAN and bank account**? Razorpay will not activate without one. | Not yet registered; payments go under Alathurpadi Dars or a registered parent body. **Needs confirmation.** |
| Q4 ☑️ | How many students do you expect in the **first batch**, and in **year 3**? | 300 in batch 1 (≈ 200 men, 100 women), 3,000 by year 3. |
| Q5 ☑️ | For the **women's track**: will classes be taught by **male asatid (voice/video of the teacher only)**, by **female teachers**, or both? Any rules on women's photos, video, or names being visible? | Male asatid on video, women students never on camera, no profile photos for women, separate batches and separate doubt forums. |
| Q6 ☑️ | **Recorded vs live**: for batch 1, are all 100 classes recorded in advance, live and then recorded, or a mix? | Launch (early Ramadan) is recorded-only, because in-app live ships in phase 2. After that: live per schedule inside SUFFA, recording published automatically. |
| Q7 ⏳ | What is the **monthly infrastructure budget** for year 1 (servers, video, SMS, email, domain)? | ₹5,000–₹15,000 per month. ⚠️ With Cloudflare Stream and Firebase SMS the production estimate is now **₹14,000–25,000 per month** at 300 students ([04 §9](04-architecture.md#9-hosting-and-environments)); development costs about ₹400 a month. |
| Q8 ⏳ | **Who will build it right now?** Partly answered 11 Dec 2026: **four developers**. Still open: their skills (Next.js / Flutter / backend), whether the four include the Android developer ([R1](#r-local-first-development-and-the-11-dec-evening-decisions)), and is there a senior mentor (alumni / professional)? | Four developers in four seats, one of them on the Android app ([22 §2](22-modular-development-guide.md#2-the-four-seats)), ~12 productive hrs/week each, one alumni mentor reviewing PRs. The app is about 50 hours short on this plan ([08 §6](08-timeline-and-roadmap.md#6-capacity-reality-check)). |
| Q9 ⏳ | **Domain**: a new domain (e.g. `suffaonline.in`) or a subdomain like `suffa.alathurpadidars.in`? Who controls the DNS of alathurpadidars.in? (16 Dec: its DNS is on Cloudflare; the account holder is still to be named.) | New domain `suffaonline…` (to be bought) and `alathurpadidars.in` links to it. |
| Q10 ☑️ | **UI language**: Malayalam only, Malayalam + English, or Malayalam + English + Arabic UI? (Kitab text is Arabic either way.) | Malayalam + English UI, switchable; Arabic for kitab content only. |
| ~~Q11~~ ✅ | Mobile app at launch? | **Answered 11 Dec 2026:** at least the **Android app is mandatory at launch**. → Flutter Android study app at launch, iOS later. [ADR 0009](decisions/0009-android-app-at-launch.md) |
| Q12 ☑️ | Is there **Samastha / Dars committee approval** needed for content, fees, or teacher selection? Who signs off? | A SUFFA Academic Committee approves curriculum and teachers; ADSA executive approves fees and budget. |

---

## A. Vision, organisation and governance

| # | Question | Default |
|---|---|---|
| A1 ☑️ | One-sentence mission of SUFFA Online Dars, in your own words? | "Bring the traditional Alathurpadi dars, taught by recognised asatid, to Malayalis anywhere who cannot sit in a dars." |
| A2 ☑️ | What does **SUFFA** stand for (acronym or reference to Ashab al-Suffa)? How should it be written: SUFFA, Suffa, صُفّة? | Reference to Ahl al-Suffa; written **SUFFA** in Latin script. |
| A3 ☑️ | Who is the **owner** of the platform, code and content: ADSA, Alathurpadi Dars management, or a separate trust? | ADSA owns code; content copyright with Alathurpadi Dars / the teachers (see L-section). |
| A4 ⏳ | What committees exist (or should exist): executive, academic, technical, finance, media? Who is on each and how are they replaced each year? | Five committees as in [01-overview](01-project-overview.md#7-governance); members change every academic year. |
| A5 ☑️ | Should the platform carry Samastha branding/logo, or only "affiliated with" text? | Text mention only, no Samastha logo without written permission. |
| A6 ☑️ | Long-term: only Alathurpadi teachers, or open to teachers from **other dars and colleges** (as your message says)? How are outside teachers vetted? | Open to guest asatid approved by the Academic Committee. |
| A7 ☑️ | Will SUFFA ever offer courses beyond dars kitabs (Arabic language, Quran tajwid, Malayalam Islamic history, kids' madrasa)? | Yes, later; data model supports any course type. |
| A8 ☑️ | Is SUFFA meant to **earn a surplus** for ADSA/dars activities, or only to break even? | Break even in year 1, small surplus from year 2 reinvested. |

## B. Users and roles

| # | Question | Default |
|---|---|---|
| B1 ☑️ | Confirm the roles: **Guest (visitor), Student, Teacher (Ustad/Ustada), Guest Teacher, Academic Coordinator, Academic Manager, Committee Member, Finance, Support, Content Editor, Admin, Super Admin/Developer.** Any missing or extra? | As listed; see [02-users-and-roles](02-users-and-roles.md). |
| B2 ☑️ | Can one person have **several roles** (e.g. a student who is also a developer)? | Yes, roles are additive. |
| B3 ☑️ | Minimum **age** for students? Can **parents** register children / see their progress? | 15+ self-register; under 18 needs guardian consent; parent accounts in phase 3. |
| ~~B4~~ ✅ | **Sign-in method** | **Answered 11 Dec 2026:** phone OTP and WhatsApp OTP are a must at launch; cost is not an issue. Email OTP and Google also at launch. → [ADR 0008](decisions/0008-sign-in-methods.md). SMS codes are sent by **Firebase** (decided later the same day, [ADR 0012](decisions/0012-firebase-phone-otp.md)); WhatsApp codes through Meta. |
| B5 ☑️ | Should students be **verified** (ID, mahallu/reference letter) before joining, especially women's track? | No ID check; women's track requires a female or guardian contact on file. |
| B6 ☑️ | What **profile fields** are needed: name, gender, DOB, country, city, mahallu, phone, WhatsApp, previous dars/madrasa level, profession? | Name, gender, DOB, country, phone/WhatsApp, prior study level. Others optional. |
| B7 ☑️ | Does **gender** strictly decide which track a student can join (men → 1-year, women → 2-year)? | Yes, gender chosen at sign-up locks the track; admin can correct. |
| B8 ☑️ | Will **teachers be paid** (honorarium per class / monthly) through the platform's finance module? | Yes, honorarium per class, tracked in finance module, paid outside the platform by bank transfer. |
| B9 ☑️ | Can students **message teachers directly**, or only through the doubt-clearing system? | Only through doubt-clearing (moderated). No private chat. |

## C. Academics and curriculum (from your PDFs)

What I found in `Academic/`:
- **Men (للرجال):** 1 year, 1 Ramadan 1448 → 20 Sha'ban 1449 (≈ 8 Feb 2027 → 17 Jan 2028).
- **Women (للنساء):** 2 years, 1 Ramadan 1448 → 20 Sha'ban 1450 (≈ 8 Feb 2027 → 5 Jan 2029).
- Year 1 (both): **Fiqh** (كتاب المتفرد), **Tasawwuf** (الأربعون النووية), **Tahseen al-Qira'ah** (Fatiha + surahs 105–114).
- Year 2 (women): **Selected Surahs**, **Selected Hadiths**, **Masa'il al-Nisa**.
- Each subject: 30 classes (28 teaching modules + 2 revision), 20–30 min. "Month 3", "Special 10", "100 classes" per year.

*(Gregorian dates use the Umm al-Qura calendar; Kerala moon sighting may shift by one day.)*

| # | Question | Default |
|---|---|---|
| C1 ☑️ | What does **"MONTH 3"** mean: 3 classes per month per subject, or 3 months? | 3 classes per subject per month (≈ 1 class every 10 days per subject). |
| C2 ☑️ | What are **"SPECIAL 10"** classes: guest lectures, Ramadan specials, exam prep, events? Are they per subject or per year? | 10 per year, shared across subjects, live talks by guest asatid. |
| C3 ☑️ | The **DAY column** is empty on the printed PDF, but the hidden text says **Monday (Fiqh), Wednesday (Tasawwuf), Saturday (Tahseen)**. Is that the plan? What **time** (IST and Gulf time)? | Mon/Wed/Sat, 9:30 PM IST (8:00 PM UAE). |
| C4 ⏳ | Are the women's year-2 subjects (السور المختارات, الأحاديث المختارات, مسائل النساء) defined yet? Which kitabs? | Not yet defined; module lists to be added later in the same format. |
| C5 ☑️ | Can someone join **mid-year** (e.g. after Ramadan) and watch from module 1? | Yes for recorded access; certificate requires all modules + exam. |
| C6 ☑️ | Does a student have to take **all three subjects** or can they pick one? | All three (one course = one track-year). Single-subject enrolment in phase 3. |
| C7 ☑️ | **Assessment**: quizzes per module? Mid-term and final exam? Oral (viva) for Tahseen al-Qira'ah recitation? | MCQ quiz per module (optional), final written exam per subject, recitation audio upload for Tahseen. |
| C8 ☑️ | **Pass criteria** and **certificate**: attendance %, exam %? Who signs certificates? Printed or digital? | 75% modules completed + 40% exam → digital certificate with QR verify, signed by Principal & ADSA President. |
| C9 ☑️ | How is **attendance** counted for recorded classes: watched ≥ 80% of the video? | Watched ≥ 80% of the lesson video, or present in live class ≥ 15 min. |
| C10 ☑️ | Is there **ijazah / sanad** to be mentioned for any kitab? Should the platform show the teacher's sanad? | Optional "Teacher's sanad" text on the teacher profile. |
| C11 ☑️ | What **holidays / breaks** in the calendar (Eid, exams at the main dars)? | Eid al-Fitr and Eid al-Adha weeks off; schedule auto-skips Hijri holidays. |
| C12 ☑️ | Will there be a **second batch** starting next Ramadan (overlapping), or one intake per year? | One intake per year, every 1 Ramadan. |
| C13 ⏳ | Note: the Fiqh and Tahseen PDFs contain **hidden leftover text from the Arba'in file** (copy-paste gives garbled text). Can the academic team share the **source files** (Illustrator/Word/Sheet) so module data can be imported cleanly? | I re-typed the visible tables into `docs/academics/`; please verify. |
| C14 ☑️ | Fiqh says "20–30 min" but the others say "20 min". Which is right? | 20–30 min for all. |
| C15 ☑️ | Year 1 has the **same three subjects for men and women**. Can **one set of recordings serve both tracks** (teacher on video, separate batches and forums), or must women's classes be recorded separately? | One shared recording per module; separate live sessions, doubts and forums per track. Halves recording cost. |

## D. Classes: recorded, live, schedule

| # | Question | Default |
|---|---|---|
| D1 ☑️ | Where will **recording** happen: a studio room at the dars, the teacher's phone, or a screen recorder? Who edits? | A simple studio corner at the dars (camera + lapel mic), edited by the Media team. |
| D2 ☑️ | **Video or audio**? Many learners abroad have limited data. Offer **audio-only** download for every lesson? | Video + auto-generated audio-only version for every lesson. |
| D3 ☑️ | Should students be able to **download lessons for offline** use in the app? | Yes in the mobile app (encrypted, expires when course access ends). Not on web. |
| D4 ☑️ | **Live classes** (inside SUFFA): may students **speak** (teacher allows one at a time, audio only), or only type in chat? Max live participants per class? | Chat for everyone; teacher can let a student speak (audio only, never video). Up to 1,000 live. |
| D5 ☑️ | Will teachers **go live from a laptop** at the dars studio corner, or from their own phones at home? | Laptop + external mic at the studio corner for regular classes; phone allowed for doubt sessions. |
| D6 ☑️ | Is **content protection** important (stop screen recording / sharing paid videos), or is wider spread of the knowledge fine? | Basic protection (signed URLs, watermark with student name); no heavy DRM. |
| D7 ☑️ | Free lessons live **inside SUFFA** (free sign-up). Is it still OK to post **short promo clips** on Instagram/YouTube for marketing? | Yes, short clips only for marketing; every lesson itself stays in SUFFA. |
| D8 ☑️ | Video **resolution**: is 720p enough? | 360p/480p/720p adaptive; no 1080p (cost). |

## E. Documents, notes, doubt clearing, assessments

| # | Question | Default |
|---|---|---|
| E1 ☑️ | What **documents** per lesson: kitab page scans, typed Arabic text, Malayalam notes, summary sheets? | Kitab PDF per subject + Malayalam notes PDF per module. |
| E2 ☑️ | Is the **kitab text allowed to be shared** (copyright of the printed edition)? | Use own typed text or public-domain editions; scans only with permission. |
| E3 ☑️ | **Doubt clearing**: per-lesson Q&A thread, private question to teacher, or a weekly live doubt session? Who answers if the teacher is busy? | Per-lesson questions (public to batch, can be anonymous), answered by teacher or Teaching Assistant, plus monthly live doubt session. |
| E4 ☑️ | Can students submit **voice questions** (easier for older learners)? | Yes, voice notes up to 2 minutes. |
| E5 ☑️ | Should answered doubts become a searchable **FAQ / fatwa-like knowledge base**? Any risk of answers being shared out of context? | Searchable within the course only, with "for this lesson's context" label; not public. |
| E6 ☑️ | **Notes by students**: personal notes and bookmarks on a lesson timestamp? | Yes, private notes + timestamp bookmarks (phase 2). |

## F. Language, culture and religious guidelines

| # | Question | Default |
|---|---|---|
| F1 ☑️ | **Calendar**: show Hijri dates first, Gregorian second? Which Hijri source (Samastha moon sighting announcement vs computed)? | Hijri first; computed Umm al-Qura with manual admin override after Kerala moon sighting. |
| F2 ☑️ | **Prayer-time awareness**: avoid scheduling live classes at prayer times in Kerala/Gulf? Show prayer times? | Scheduler warns about Maghrib/Isha overlap for IST & UAE; no prayer-time feature. |
| F3 ☑️ | Rules for **images**: no human/animal images in course art? Teacher photos allowed? | Teacher photos allowed (with consent); course art is calligraphy/geometric only; no women's photos. |
| F4 ☑️ | **Music**: no background music in videos/ads (nasheed without instruments only)? | No music. |
| F5 ☑️ | **Fonts**: your PDFs use Anek Malayalam. Arabic font preference (Amiri, Noto Naskh, Scheherazade, KFGQPC for Quran)? | Anek Malayalam, Noto Naskh Arabic, KFGQPC Uthmanic Hafs for Quran text. |
| F6 ☑️ | Advertising of **third parties** on the platform (sponsorship)? | None; only SUFFA/ADSA announcements. |

## G. Features and UX

| # | Question | Default |
|---|---|---|
| G1 ☑️ | Must-have screens at launch? My list: landing, course page, sign-up, payment, "My Courses", lesson player with notes, schedule, doubts, profile. Anything else? | That list. See [03-features](03-features-and-services.md). |
| G2 ☑️ | **Gamification** (streaks, badges, leaderboard)? Some may find it inappropriate for ilm. | Gentle streaks and progress bar; no public leaderboard. |
| G3 ☑️ | **Notifications**: which reminders and announcements should go by **WhatsApp** (sent automatically by the platform), and which only as app push/email? | All class reminders and payment receipts by WhatsApp + push + email at launch (WhatsApp API is set up for OTP anyway). |
| G4 ☑️ | **Community** features: batch discussion forum, study groups, or none (to avoid mixing)? | Moderated batch forum per gender track; no DMs between students. |
| G5 ☑️ | **Accessibility** for older learners: large text mode, slow playback, Malayalam voice guidance? | Large-text toggle, 0.75×–2× speed, simple navigation. |
| G6 ⏳ | **Brand**: is the blue/pink style and "SUFFA ONLINE DARS" wordmark in your PDFs the official brand? Is there a logo? | **Theme decided 17 Dec 2026** by the project lead: the team's app design "SUFFA app UI V12" for the whole project: blue `#0859df`, green `#48c099`, navy `#06285a`, Inter and Poppins ([11 §2](11-ui-ux.md#2-brand-the-suffa-app-design-v12)). This replaces the alathurpadidars.in navy and gold chosen earlier that day. The "SUFFA ONLINE DARS" wordmark stays, with the leaf icon from V12. ⏳ Official logo file (SVG), and where the V12 design file is kept. |
| G7 ☑️ | **Dark mode**? | Yes (low effort with design tokens). |

## H. Mobile app (Flutter)

| # | Question | Default |
|---|---|---|
| H1 ☑️ | When should **iOS** follow, and is there someone with a Mac? (Android at launch is decided.) | iOS in phase 4, when a Mac and Apple developer account ($99/yr) are available. |
| H2 ☑️ | **In-app payments**: Apple/Google take a cut for digital content bought inside apps. OK to sell courses **only on the website**, with the app for watching? | Yes: purchase on web, app is "reader" style. |
| ~~H3~~ ✅ | **Google Play account** in whose name? | **Answered 16 Dec 2026:** an **organisation account in ADSA's name** from the start. Needs a D-U-N-S number (requested free via Apple's D-U-N-S tool by 18 Dec); if it has not arrived by 2 Jan, chase D&B and consider its paid express service; web-first launch is the last resort. [25](25-play-store.md) |

## I. Technology and infrastructure

| # | Question | Default |
|---|---|---|
| I1 ☑️ | **Hosting**: partly answered 11 Dec 2026: **development is local** on the dev server, the **cloud is for production** ([ADR 0010](decisions/0010-local-first-development.md)). Still open for production: AWS only (since S3 is AWS), or managed platforms (Vercel / Railway / Render / Neon) that are easier for students? | Managed: Vercel (web), Railway or Render (API), Neon or AWS RDS (Postgres), AWS S3 (Mumbai). See [04-architecture](04-architecture.md). |
| I2 ⏳ | Who holds the **master accounts** (AWS root, domain registrar, GitHub org, Razorpay, Google)? Shared password manager? | ADSA-owned shared email + Bitwarden organisation; 2 trustees hold recovery. |
| I3 ⏳ | Is the GitHub repo going to move to a **GitHub organisation** (e.g. `adsa-suffa`) so access survives when students leave? | Yes, create an org; personal repo transferred. |
| I4 ☑️ | **Monorepo** (web + api + mobile + docs in one repo) or separate repos? | One monorepo (Turborepo + pnpm), Flutter app in `apps/mobile`. |
| I5 ☑️ | **ORM**: Prisma (easier to learn) or Drizzle (closer to SQL)? | Drizzle (TypeScript, SQL-like, no binary engine). See ADR draft. |
| I6 ☑️ | Admin panel: build custom in Next.js, or use a ready admin tool? | Custom admin inside the Next.js app (`/admin`), shared components. |
| I7 ☑️ | Should there be a **public API** for other dars to integrate later? | No; internal API only, documented with OpenAPI. |

## J. Video platform (your "?")

| # | Question | Default |
|---|---|---|
| ~~J1~~ ✅ | Video platform | **Answered 11 Dec 2026:** everything in-built in web/app, no external usage; build later if not possible. → **Cloudflare Stream** (recorded, our own player; chosen on the evening of 11 Dec, replacing Bunny Stream) + **LiveKit** (live, embedded), live in phase 2. [ADR 0006](decisions/0006-video-in-platform.md), [ADR 0011](decisions/0011-cloudflare-stream.md) |
| J2 ☑️ | How many **hours of video** per year? (100 classes × 25 min ≈ 42 hours per track-year.) | ≈ 85 hours/year (men + women + specials). |

## K. Payments, pricing, finance

| # | Question | Default |
|---|---|---|
| K1 ⏳ | **Price** per course (India) and for students abroad (same INR price or USD/AED price)? | Same INR price worldwide; Razorpay international cards enabled. |
| K2 ☑️ | **Instalments** (monthly), **scholarships / sponsor a student**, **family discount**, **coupon codes**? | Full or 3 instalments; coupons; "sponsor a student" donation in phase 2. |
| K3 ☑️ | **Refund policy**? | Full refund within 7 days if < 3 lessons watched. |
| K4 ⏳ | Are payments **fees** or **donations** (affects GST, 80G, receipts)? | Fees; donations kept separate. Needs a CA's advice. |
| K5 ⏳ | Is ADSA/dars **GST registered**? Who is the **Chartered Accountant**? | Not registered; CA to confirm threshold/exemption. |
| K6 ☑️ | Expense heads to track: teacher honorarium, media, servers, marketing, staff, events. Any others? | Those six + "miscellaneous". See [07-finance](07-finance.md). |
| K7 ☑️ | Who **approves expenses**, and who can **see** finance reports (committee, all members)? | Finance Secretary records, Treasurer approves, Committee views reports. |
| K8 ⏳ | Razorpay's FAQ says **NGOs cannot use international payments**, and donations from foreign citizens may need **FCRA** registration. Which entity will collect fees from students abroad? (Ask the CA.) | To be decided with the CA; launch with Indian payments + payment links, add international after approval. See [07-finance §2](07-finance.md#2-legal-entity-and-razorpay-blocker). |

## L. Legal, privacy, compliance

| # | Question | Default |
|---|---|---|
| L1 ⏳ | **Teacher consent**: written agreement that their recorded lessons can be used by SUFFA (and for how long)? | Yes, a simple content licence form signed by each teacher. |
| L2 ⏳ | **Data privacy**: India's DPDP Act applies; Gulf/EU students too. Who is the privacy contact? | ADSA General Secretary as "grievance officer"; privacy policy drafted for review. |
| L3 ⏳ | Terms of Use, Privacy Policy, Refund Policy: will a lawyer review? (Razorpay requires all three on the site.) | Drafts in docs, reviewed by a volunteer advocate. |

## M. Digital marketing and community

| # | Question | Default |
|---|---|---|
| M1 ⏳ | Existing channels: Instagram, YouTube, Facebook, WhatsApp channel of Alathurpadi Dars / ADSA? Follower counts? | Use existing dars and ADSA channels + new SUFFA Instagram & YouTube. |
| M2 ☑️ | Main target countries? (UAE, Saudi, Qatar, Oman, Kuwait, Bahrain, UK, US, Malaysia, Kerala itself?) | GCC first, then India, then UK/US/Canada/Australia. |
| M3 ☑️ | Marketing budget for launch? Paid ads allowed? | ₹20,000 launch; Meta ads to GCC Malayalis. |
| M4 ☑️ | Will alumni / mahallu committees / KMCC / SKSSF networks help promote? | Yes, through partnerships (to be confirmed). |

## N. Team, development process, handover

| # | Question | Default |
|---|---|---|
| ~~N1~~ ✅ | How long does a student stay in the dars? | **Answered 11 Dec 2026:** usually **7 years**, and a student **may do the same job for all 7 years, or even after becoming an alumnus**. → No fixed term and no yearly rotation: a seat changes hands only when its holder steps down. A yearly review in Sha'ban checks access and backups. See [20-handover](20-handover-and-maintenance.md). |
| ~~N2~~ ✅ | When can developers work, and on what machines? | **Answered 11 Dec 2026:** evenings free; **Thursday noon → Saturday 9:30 AM** free (apart from prayers, meals and routine); some have personal laptops; a **computer lab** is available; **3 days' leave every month**. → Weekly build block Thu–Sat; local-first development against the dev server ([18](18-environment-setup.md)). |
| N3 ☑️ | Project management tool: GitHub Projects (free, close to code), Notion, Trello? | GitHub Projects + Issues. |
| N4 ☑️ | Will you accept contributions from **outside volunteers** (alumni working in IT)? | Yes, with code review by a core maintainer. |
| N5 ☑️ | **Code language**: all code and docs in English (easier for future devs), user content in Malayalam/Arabic? | Yes. |

## O. Timeline and budget

| # | Question | Default |
|---|---|---|
| O1 ☑️ | Hard deadlines besides 1 Ramadan 1448? (Launch announcement, admissions opening date?) | Admissions open on **1 Sha'ban 1448 (≈ 9 Jan 2027)**, as in the timeline ([08](08-timeline-and-roadmap.md)). *(Corrected 11 Dec: this line used to say "15 Rajab ≈ 5 Jan", which matched neither the calendar nor the timeline.)* |
| O2 ⏳ | **Total year-1 budget** (all heads) and funding source (ADSA funds, sponsors, fees)? | ₹3–5 lakh, from sponsors + fees. ⚠️ The current estimate is about **₹5.24 lakh** ([07](07-finance.md)); the plan follows the estimate, see "Still needed" row 9. |

## P. Agent skills and repository conventions

| # | Question | Default |
|---|---|---|
| ~~P1~~ ✅ | OK to add the proposed **CLAUDE.md / AGENTS.md** and project skills listed in [10-ai-agent-setup](10-ai-agent-setup.md) to the repo? | **Answered 11 Dec 2026:** commit vetted copies. → SUFFA skills plus Anthropic's `frontend-design`, `webapp-testing`, `skill-creator`, `pdf`, `xlsx` and Vercel's `next-performance` are in `.claude/skills/` ([THIRD_PARTY.md](../.agents/skills/THIRD_PARTY.md)). |
| P2 ☑️ | Which AI tools will students use: Claude Code, Cursor, Copilot, Gemini? (Decides whether we add `AGENTS.md` too.) | Mixed; ship both `CLAUDE.md` and `AGENTS.md`. |
| P3 ☑️ | The repo has a committed **`.DS_Store`** (macOS file). OK to remove it and add a `.gitignore`? | Yes. |
| P4 ☑️ | The `Academic/` folder has spaces in a file name (`COURSE STRUCTURE pdf.pdf`). OK to move PDFs to `docs/academics/source/` with kebab-case names? | Left where they are for now; I'll move them once you agree. |

## R. Local-first development and the 11 Dec evening decisions

| # | Question | Default |
|---|---|---|
| R1 ⏳ | Do the **four developers include the Android developer**? Who takes which seat (A Platform, B Learning, C Admissions and money, D Android)? | Yes, four in total; names go in [22 §2](22-modular-development-guide.md#2-the-four-seats). The Android app is then about 50 hours short before launch: a second Flutter developer, even part-time, is strongly advised. |
| R2 ☑️ | **Dev server:** which computer is it, who is its administrator, and can it stay on from Thursday noon to Saturday 9:30 AM and in the evenings? What happens when its owner is away? | The project lead's computer, awake during build blocks, with a second person able to start it. Anyone can fall back to running the same compose file on their own laptop. |
| R3 ☑️ | Can **Tailscale and Node** be installed on the **computer lab** machines? | Not yet; developers use personal laptops until the lab administrator installs them. |
| R4 ☑️ | **Firebase SMS** costs about ₹6 per code in India and ₹3–19 in the Gulf, and phone numbers are processed by Google. Are both acceptable, and is **WhatsApp OTP still required at launch** through Meta? | Yes to all. WhatsApp becomes the default button once Meta approves; sessions last 90 days so codes are rare. |
| R5 ☑️ | The **Android application ID** (for example `in.alathurpadidars.suffa`). It is permanent once the app is uploaded. | **`in.alathurpadidars.suffa`**. Permanent from the first Play upload; changeable until then. |
| R6 ☑️ | **Live classes:** stay with LiveKit (two-way, students can ask by voice, teacher broadcasts from the browser), or use **Cloudflare Stream Live** (one vendor, one-way broadcast, teacher needs an encoder app)? | Stay with LiveKit ([ADR 0006](decisions/0006-video-in-platform.md)); decide finally before phase 2 work starts. |
| R7 ☑️ | **Redis:** agree to launch without it? | Yes. [ADR 0013](decisions/0013-no-redis-at-launch.md) is **Accepted**; it lists the signs that mean "add it". |
| R8 ☑️ | **Production storage and accounts:** Amazon S3 in production as in your first message, a **separate production Cloudflare account**, and the Cloudflare, Tailscale and Firebase accounts moved to an ADSA-owned email before launch? | Yes to all three. |
