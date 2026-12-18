# 03 · Features and Services

**Priority:** **M** = Must · **S** = Should · **C** = Could · **W** = Won't (for now)
**Phase:** **P1** MVP for 1 Ramadan 1448 (≈ 8 Feb 2027) · **P2** Ramadan–Shawwal (Feb–Apr 2027) · **P3** Dhu al-Qa'dah–Safar (May–Aug 2027) · **P4** Rabi' I–Sha'ban (Sep 2027–Jan 2028) · **L** later. Dates up to launch: [project plan](project-plan.md); after launch: [§20](#20-roadmap-after-launch).

Each feature belongs to exactly **one module** (see [04-architecture §5](04-architecture.md#5-modules)). The module code is the prefix of the feature ID.

> 🟡 **Assumption** (Q1, G1): phases below assume a lean MVP for 1 Ramadan.

## 1. Public website — `SITE`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| SITE-01 | Landing page: mission, ADSA/Alathurpadi intro, courses, teachers, testimonials, CTA | M | P1 |
| SITE-02 | Course catalogue and course detail page (syllabus from module data, schedule, fee, FAQ) | M | P1 |
| SITE-03 | Teacher profiles (bio, subjects, optional sanad) | S | P1 |
| SITE-04 | Free preview lessons (first module of each subject) | S | P1 |
| SITE-05 | Policies: Terms, Privacy, Refund & Cancellation, Contact (required by Razorpay) | M | P1 |
| SITE-06 | Malayalam / English language switch | M | P1 |
| SITE-07 | Announcements and blog (articles, events) | C | P3 |
| SITE-08 | SEO: metadata, Open Graph, sitemap, structured data (Course schema) | S | P1 |
| SITE-09 | Donation / sponsor-a-student page | C | P3 |
| SITE-10 | Certificate verification page (`/verify/<code>`) | S | P3 |

## 2. Identity and accounts — `AUTH`, `USER`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| AUTH-01 | Sign up / sign in with email OTP | M | P1 |
| AUTH-02 | Google sign-in | M | P1 |
| AUTH-03 | Phone OTP by SMS (Firebase Authentication) and WhatsApp OTP, with automatic SMS fallback ✅ decided | M | P1 |
| AUTH-04 | 2FA for staff (TOTP) | M | P1 |
| AUTH-05 | Device/session management (max devices, sign out others) | S | P2 |
| AUTH-06 | Apple sign-in (iOS) | M for iOS | P4 |
| USER-01 | Profile: name (Latin + Malayalam), gender, DOB, country, city, phone, WhatsApp, prior study level | M | P1 |
| USER-02 | Preferences: UI language, time zone (auto), large text, notification channels | S | P1 |
| USER-03 | Role & permission management (admin) | M | P1 |
| USER-04 | Invitations for teachers and staff | M | P1 |
| USER-05 | Data export and account deletion request (DPDP) | S | P3 |
| USER-06 | Guardian linking for minors | C | L |

## 3. Courses and curriculum — `CURR`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| CURR-01 | Programmes/tracks (Men 1-year, Women 2-year) with gender rules | M | P1 |
| CURR-02 | Years → subjects → kitab → modules (Arabic + Malayalam titles, reference: hadith range / surah / bab) | M | P1 |
| CURR-03 | Module types: teaching, revision, special | M | P1 |
| CURR-04 | Import curriculum from CSV/Sheet (the module-distribution tables) | S | P1 |
| CURR-05 | Free short courses / series (not part of the dars tracks) | S | P3 |
| CURR-06 | Prerequisites (year 2 requires year 1) | S | P4 |
| CURR-07 | Curriculum versioning (edit next year's syllabus without changing current batch) | S | P4 |

## 4. Admissions and enrolment — `ENRL`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| ENRL-01 | Apply to a batch (gender-checked), with consent checkboxes | M | P1 |
| ENRL-02 | Enrolment activated automatically on payment capture | M | P1 |
| ENRL-03 | Free seat / scholarship request and approval | S | P1 |
| ENRL-04 | Coupons (percentage/fixed, limit, expiry) | S | P1 |
| ENRL-05 | Manual enrolment by admin (offline payment, sponsor) | M | P1 |
| ENRL-06 | Waitlist / seat limit per batch | C | P2 |
| ENRL-07 | Late join (mid-year) with access to past lessons | S | P2 |
| ENRL-08 | Transfer between batches | C | P4 |

## 5. Learning — `LEARN`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| LEARN-01 | "My Courses" dashboard: next lesson, progress, upcoming live classes | M | P1 |
| LEARN-02 | Lesson page: video player, audio-only toggle, notes PDF, module info (Arabic/Malayalam) | M | P1 |
| LEARN-03 | Resume where left off; mark complete at ≥ 80% watched | M | P1 |
| LEARN-04 | Playback speed 0.75×–2×, 10-second skip | M | P1 |
| LEARN-05 | Release schedule: lessons unlock on their scheduled date (drip) | S | P1 |
| LEARN-06 | Personal notes and timestamp bookmarks | C | P3 |
| LEARN-07 | Offline download (mobile app, encrypted) | S | P3 |
| LEARN-08 | Transcripts / captions (Malayalam) | C | L |
| LEARN-09 | Streaks and gentle reminders | C | P3 |
| LEARN-10 | Kitab reader (Arabic text with harakat, page per module) | C | L |

## 6. Live classes — `LIVE`

> ✅ Decided: live classes run **inside SUFFA** (LiveKit), never in outside apps ([ADR 0006](decisions/0006-video-in-platform.md)). Live ships in **P2**; launch is recorded-only.

| ID | Feature | Pri | Phase |
|---|---|---|---|
| LIVE-01 | Class schedule per batch (local time + Hijri date) for releases and live sessions | M | P1 |
| LIVE-02 | Teacher "Go live" from teacher portal (browser camera + mic); students watch in web and app | M | P2 |
| LIVE-03 | Exact live attendance from join/leave events | M | P2 |
| LIVE-04 | Automatic recording → imported to the recorded-lesson library and linked to the module | M | P2 |
| LIVE-05 | Live chat with TA moderation; saved with the session | M | P2 |
| LIVE-06 | Raise hand → teacher lets a student speak (audio only, never video) | S | P2 |
| LIVE-07 | Calendar export (ICS) | S | P2 |
| LIVE-08 | Audio-only live mode for students on mobile data | S | P2 |

## 7. Documents and notes — `DOCS`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| DOCS-01 | Attach PDFs (notes, kitab pages) to modules; view in browser, download if allowed | M | P1 |
| DOCS-02 | Subject-level resources (full kitab PDF, glossary) | S | P1 |
| DOCS-03 | Watermark downloaded PDFs with student name/ID | C | P3 |
| DOCS-04 | Audio resources (recitation samples for Tahseen) | S | P2 |

## 8. Doubt clearing — `DOUBT`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| DOUBT-01 | Ask a doubt on a lesson (text; optional anonymous to classmates) — minimal version at launch | M | P1 |
| DOUBT-02 | Voice doubts (≤ 2 min) | S | P2 |
| DOUBT-03 | Teacher/TA inbox with filters (unanswered, subject, age), answer by text or voice | M | P2 |
| DOUBT-04 | Answered doubts visible to the batch under the lesson ("for this lesson's context") | S | P2 |
| DOUBT-05 | SLA tracking (72 h) and escalation to academic manager | S | P3 |
| DOUBT-06 | Monthly live doubt session scheduling | S | P2 |
| DOUBT-07 | Search past doubts in a course | C | P4 |

> No outside channels: a minimal in-app "Ask a doubt" box (DOUBT-01) ships at launch, answered from a simple staff list; the full inbox follows in P2.

## 9. Assessment — `ASSESS`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| ASSESS-01 | Module quiz (MCQ, true/false), auto-graded, unlimited attempts | S | P2 |
| ASSESS-02 | Final exam per subject (MCQ + short answer), time-limited window | M | P3 |
| ASSESS-03 | Recitation upload for Tahseen al-Qira'ah, graded by teacher with rubric | S | P3 |
| ASSESS-04 | Gradebook, result publication by academic manager | M | P3 |
| ASSESS-05 | Question bank per subject/module | S | P3 |
| ASSESS-06 | Viva / oral exam booking | C | L |

## 10. Attendance and progress — `PROG`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| PROG-01 | Per-lesson completion and subject % | M | P1 |
| PROG-02 | Attendance (recorded ≥ 80% watched or live presence) | S | P2 |
| PROG-03 | Inactive-student alerts to coordinator | S | P2 |
| PROG-04 | Student progress report (PDF/print) | C | P4 |

## 11. Certificates — `CERT`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| CERT-01 | Certificate template (Arabic/Malayalam/English), PDF generation | M | P4 |
| CERT-02 | QR code + public verification page | S | P4 |
| CERT-03 | Bulk issue for a batch after results | M | P4 |

## 12. Payments and finance — `PAY`, `FIN`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| PAY-01 | Razorpay checkout (UPI, cards, netbanking, wallets), INR | M | P1 |
| PAY-02 | Webhook-verified payment capture → enrolment | M | P1 |
| PAY-03 | International cards (after Razorpay approval) | M | P1 |
| PAY-04 | Receipts (PDF + email) with receipt number | M | P1 |
| PAY-05 | Instalments (e.g. 3 parts) | S | P2 |
| PAY-06 | Refunds (request → approve → Razorpay refund API) | S | P2 |
| PAY-07 | Payment links for offline/WhatsApp collection | S | P1 |
| PAY-08 | Sponsor-a-student (donation, separate account head) | C | P3 |
| FIN-01 | Income ledger auto-filled from payments; settlements reconciliation | S | P3 |
| FIN-02 | Expense entry with category, bill upload, approval | S | P3 |
| FIN-03 | Teacher honorarium tracking and payout records | S | P3 |
| FIN-04 | Budget vs actual, profit/surplus per batch, monthly reports (CSV/PDF) | S | P3 |
| FIN-05 | Finance dashboard for committee (read-only) | S | P3 |

## 13. Communication — `NOTIFY`, `COMM`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| NOTIFY-01 | Transactional email (OTP, welcome, receipt, class reminder) | M | P1 |
| NOTIFY-02 | Push notifications (web push + mobile) | S | P2 |
| NOTIFY-03 | WhatsApp template messages sent by the platform (reminders, receipts, results) | S | P1 |
| NOTIFY-04 | In-app notification centre | S | P2 |
| NOTIFY-05 | User notification preferences | S | P2 |
| COMM-01 | Batch announcements by coordinator | M | P1 |
| COMM-02 | Moderated batch forum (per gender track) | C | P4 |
| COMM-03 | Feedback surveys (per subject, end of term) | S | P3 |

## 14. Teacher portal — `TEACH`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| TEACH-01 | My subjects, upcoming classes (host live in P2) | M | P1 |
| TEACH-02 | Doubt inbox (see DOUBT-03) | M | P2 |
| TEACH-03 | Upload raw recording (goes to media team for editing) | S | P2 |
| TEACH-04 | Grading queue | M | P3 |
| TEACH-05 | My honorarium statements | C | P3 |

## 15. Academic management — `ACAD`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| ACAD-01 | Batch calendar generator: given start date, days (Mon/Wed/Sat), holidays → schedule of 100 classes | M | P1 |
| ACAD-02 | Hijri calendar with admin override after moon sighting | M | P1 |
| ACAD-03 | Assign teachers to subjects/batches | M | P1 |
| ACAD-04 | Academic dashboard: progress, attendance, doubts SLA, quiz results | S | P2 |
| ACAD-05 | Results and certificates workflow | M | P4 |

## 16. Media — `MEDIA`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| MEDIA-01 | Direct upload to Cloudflare Stream (resumable) from admin | M | P1 |
| MEDIA-02 | Encoding status webhook → lesson "ready" | M | P1 |
| MEDIA-03 | Audio-only rendition (MP3/M4A) for each lesson | S | P2 |
| MEDIA-04 | Master archive to our storage (S3 Glacier in production) | S | P1 |
| MEDIA-05 | Name watermark overlay on player | S | P2 |
| MEDIA-06 | Media library with tags, search, usage | S | P3 |

## 17. Administration and platform — `ADMIN`, `SYS`

| ID | Feature | Pri | Phase |
|---|---|---|---|
| ADMIN-01 | Admin console: users, enrolments, payments (read), content | M | P1 |
| ADMIN-02 | Audit log (who did what, when; PII access) | M | P1 |
| ADMIN-03 | Settings (fees, contact info, policies) without code change | S | P2 |
| SYS-01 | Feature flags (turn modules on/off, staged rollout) | S | P1 |
| SYS-02 | Error monitoring, uptime alerts, logs | M | P1 |
| SYS-03 | Backups and restore drill | M | P1 |
| SYS-04 | Analytics (privacy-friendly) | S | P1 |
| SYS-05 | Support desk / ticket form | S | P2 |

## 18. Mobile app — `APP`

See [14-mobile-app](14-mobile-app.md).

| ID | Feature | Pri | Phase |
|---|---|---|---|
| APP-01 | PWA (installable web app) for laptop/iPhone users until iOS app | M | P1 |
| APP-02 | Flutter Android **study app**: sign in, my courses, player (audio mode, resume), notes, schedule, push, ask a doubt, profile ✅ decided | M | P1 |
| APP-03 | Offline downloads | S | P3 |
| APP-05 | Live classes in the app (with web) | M | P2 |
| APP-04 | iOS release | S | P4 |

## 19. Services (non-software)

| Service | Owner | Description |
|---|---|---|
| **Admission help desk** | Support team | WhatsApp/phone help for sign-up and payment, in Malayalam |
| **Academic counselling** | Academic coordinators | Which course fits, study plan for busy workers |
| **Doubt clearing** | Teachers + TAs | Per-lesson and monthly live sessions |
| **Media production** | Media team | Recording, editing, publishing |
| **Technical support** | Developers on rota | Bugs, account issues |
| **Alumni community** | ADSA | Events, next-course offers |
| **Sponsor-a-student** | Finance + Executive | Donors sponsor seats for those who cannot pay |

## 20. Roadmap after launch

Feature IDs refer to the tables above. Live classes come after the launch (decision log D-05).

| Phase | Key deliverables |
|---|---|
| **P2** Feb–Apr 2027 | **LIVE-02–08 + APP-05 (in-app live, web and Android)** · DOUBT-02–04, 06 · ASSESS-01 · PROG-02–03 · TEACH-02–03 · NOTIFY-02, 04–05 · PAY-05–06 · ENRL-06–07 · MEDIA-03, 05 · ADMIN-03 · SYS-05 |
| **P3** May–Aug 2027 | APP-03 (offline downloads) · LEARN-06–07, 09 · ASSESS-02–05 · FIN-01–05 · COMM-03 · SITE-07, 09 · CURR-05 · USER-05 · MEDIA-06 |
| **P4** Sep 2027–Jan 2028 | CERT-01–03 · SITE-10 · APP-04 (iOS) · AUTH-06 · CURR-06–07 · women's year-2 curriculum · ACAD-05 · batch 1449 setup · **handover #1** |
| **Later** | Guardian accounts, kitab reader, transcripts, viva booking, forum search, more courses |
