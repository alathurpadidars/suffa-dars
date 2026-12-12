# 02 · Users and Roles

## 1. Personas

| Persona | Who | Needs | Pain points | Design implications |
|---|---|---|---|---|
| **Shafeeq, 34, Dubai** | Driver, 12-h shifts, studied madrasa till 7th std | Learn fiqh properly in short slots | Tired, irregular time, mobile data | 20-min lessons, resume where left off, audio-only, offline download |
| **Rasheeda, 41, Malappuram** | Homemaker, mother of 3 | Women's dars from reliable asatid | Can't travel; privacy | Women's track, no camera, simple Malayalam UI |
| **Haji Moideen, 63, Jeddah** | Retired accountant | Revisit kitabs he never finished | Small text, new apps | Large-text mode, very simple navigation, voice doubts |
| **Ameen, 22, London** | Engineering student | Structured study, certificate | Time zone | Recorded first, schedule in local time |
| **Ustad Abdurahman Faizy** | Senior mudarris at the dars | Teach without tech hassle | No time to learn tools | Media team uploads; teacher only answers doubts and joins live |
| **Ustada / guest teacher** | Teaches women's subjects or a special class | Limited, safe access | — | Guest role scoped to one course |
| **Faris, 19, ADSA student dev** | 2nd-year dars student, learning web dev | Contribute, learn, not break things | Exams, irregular time | Clear docs, good-first-issues, small modules |
| **Academic manager** | Senior student / staff | Schedule, track, report | Spreadsheets everywhere | Academic dashboard |
| **Finance secretary** | ADSA office bearer | Clean accounts | Manual reconciliation | Auto-imported Razorpay data, expense entry |

> 🟡 Names are illustrative only.

## 2. Roles

Roles are **additive**: one person can hold several (e.g. Student + Developer). Some roles are **scoped** to a course or batch.

| Role | Code | Scope | Description |
|---|---|---|---|
| Visitor | `visitor` | — | Not signed in; sees public pages and free previews |
| Student | `student` | per enrolment | Learns in courses they are enrolled in |
| Guardian | `guardian` | linked students | (Phase 3) sees progress of linked minors |
| Teacher (Ustad / Ustada) | `teacher` | assigned subjects | Teaches, answers doubts, runs live classes |
| Guest teacher | `guest_teacher` | one session/course, time-limited | Special classes |
| Teaching assistant | `ta` | assigned batches | Answers routine doubts, moderates forum |
| Academic coordinator | `academic_coordinator` | assigned batches | Schedules, attendance, communication with batch |
| Academic manager | `academic_manager` | all academics | Curriculum, teacher assignment, results, certificates |
| Media editor | `media_editor` | all media | Uploads, edits, publishes lesson media |
| Content editor | `content_editor` | public site | Edits pages, announcements, blog |
| Support agent | `support` | all students (read) | Helps students; cannot see payments detail or change grades |
| Finance officer | `finance` | finance | Records expenses, views payments, issues refunds (with approval) |
| Committee member | `committee` | read-only | Dashboards and reports |
| Admin | `admin` | all except system | Manages users, roles (not super admin), settings |
| Super admin / developer | `super_admin` | everything | System settings, feature flags, impersonation (audited) |

> 🟡 **Assumption** ([B1](00-open-questions.md#b-users-and-roles), [B2](00-open-questions.md#b-users-and-roles)): this list and additive roles.

### Women's track rules

> 🟡 **Assumption** ([Q5](00-open-questions.md)):
> - Gender is chosen at sign-up and decides the track; only an admin can correct it.
> - Women students' **profile photos are disabled**; their names are shown only to their teachers, TAs and academic staff of the women's track.
> - Women's track forums and doubt threads are visible only to women's track students and assigned staff.
> - Staff who can view women's personal data are limited and every access is logged in the audit log.

## 3. Permission matrix

Legend: ✅ full · 👁 read · 🔸 own/assigned only · — none

| Capability | Visitor | Student | Teacher | TA | Acad. coord. | Acad. mgr | Media | Support | Finance | Committee | Admin | Super admin |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| View public pages & free previews | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Enrol & pay | — | ✅ | — | — | — | — | — | — | — | — | — | — |
| Watch enrolled lessons | — | 🔸 | 🔸 | 🔸 | 🔸 | ✅ | ✅ | — | — | 👁 | ✅ | ✅ |
| Ask doubts | — | 🔸 | — | — | — | — | — | — | — | — | — | — |
| Answer doubts | — | — | 🔸 | 🔸 | — | ✅ | — | — | — | — | — | ✅ |
| Join / host live class | — | 🔸 join | 🔸 host | 🔸 co-host | 🔸 | ✅ | 🔸 | — | — | — | ✅ | ✅ |
| Create/edit curriculum (subjects, modules) | — | — | — | — | — | ✅ | — | — | — | — | ✅ | ✅ |
| Upload / publish media | — | — | 🔸 upload | — | — | ✅ | ✅ | — | — | — | ✅ | ✅ |
| Schedule classes | — | — | 🔸 propose | — | 🔸 | ✅ | — | — | — | — | ✅ | ✅ |
| Mark/override attendance | — | — | 🔸 | — | 🔸 | ✅ | — | — | — | — | ✅ | ✅ |
| Create quizzes/exams | — | — | 🔸 | — | — | ✅ | — | — | — | — | — | ✅ |
| Grade / publish results | — | — | 🔸 grade | — | — | ✅ publish | — | — | — | 👁 | — | ✅ |
| Issue certificates | — | — | — | — | — | ✅ | — | — | — | — | — | ✅ |
| View student profiles | — | 🔸 self | 🔸 batch | 🔸 batch | 🔸 batch | ✅ | — | 👁 | 👁 billing | — | ✅ | ✅ |
| View payments | — | 🔸 self | — | — | — | — | — | 👁 status | ✅ | 👁 totals | 👁 | ✅ |
| Refunds | — | request | — | — | — | — | — | request | ✅ (approval) | — | approve | ✅ |
| Record expenses | — | — | — | — | — | — | — | — | ✅ | 👁 | 👁 | ✅ |
| Teacher payouts | — | — | 🔸 view own | — | — | 👁 | — | — | ✅ | 👁 | 👁 | ✅ |
| Reports / dashboards | — | 🔸 own | 🔸 own | 🔸 | 🔸 | ✅ | 🔸 media | 🔸 | ✅ finance | ✅ | ✅ | ✅ |
| Manage users & roles | — | — | — | — | — | 🔸 academic roles | — | — | — | — | ✅ | ✅ |
| Site content, announcements | — | — | — | — | 🔸 batch | ✅ | — | — | — | — | ✅ | ✅ |
| Feature flags, system settings | — | — | — | — | — | — | — | — | — | — | — | ✅ |
| Impersonate user (debug) | — | — | — | — | — | — | — | — | — | — | — | ✅ (audited) |
| Audit log | — | — | — | — | — | — | — | — | — | 👁 | 👁 | ✅ |

The matrix is implemented as **permissions** (e.g. `lesson.watch`, `doubt.answer`, `payment.refund`) attached to roles in the database; code checks **permissions, never role names**. That lets the committee create new roles later without code changes. See [13-backend-api](13-backend-api.md#3-authorisation).

## 4. Authentication

✅ **Decided** (11 Dec 2026, [ADR 0008](decisions/0008-sign-in-methods.md)): **phone OTP and WhatsApp OTP are required at launch**; cost is not a constraint. No passwords.

| Method | Phase | Notes |
|---|---|---|
| **WhatsApp OTP** | 1 (launch) | Default for students; WhatsApp Business Platform *authentication* template with copy-code / one-tap button |
| **Phone OTP via SMS** | 1 (launch) | **Firebase Authentication** sends and checks the code on web and Android, in India and abroad; no DLT registration needed ([ADR 0012](decisions/0012-firebase-phone-otp.md)). Also the fallback when WhatsApp fails |
| **Email one-time code (OTP)** | 1 | For students without WhatsApp, and for staff |
| **Google sign-in** | 1 | Most students have Gmail on Android |
| **Apple sign-in** | 4 | Required by App Store if other social logins exist in iOS app |
| **Passkeys** | 3 | Optional, for staff |

**Phone number rules:** stored in E.164 format (`+9715XXXXXXXX`); one account can hold **one verified primary number** plus an optional second number (many students have an Indian and a Gulf number). A phone number can belong to only one account. The sign-in screen asks for the number first, then offers **"Send code on WhatsApp"** (default) or **"Send code by SMS"**; if WhatsApp delivery fails, it offers SMS automatically after 30 seconds.

**Abuse protection:** for WhatsApp codes, max 5 OTP requests per number per hour and per IP, 6-digit codes valid 10 minutes, max 5 attempts. For SMS, Firebase's SMS region policy (only countries where our students live), App Check, and a budget alert for spend spikes ("SMS pumping" fraud). Sessions last 90 days so students rarely need a new code.

- **Staff accounts** (admin, finance, super admin) must use **2-factor authentication** (TOTP app).
- Sessions: web uses secure http-only cookies; mobile uses short-lived access token + refresh token.
- Device limit for students: max **3 active devices** (🟡 assumption, reduces account sharing).

## 5. User lifecycle

```mermaid
stateDiagram-v2
  [*] --> Visitor
  Visitor --> Registered: sign up (email/Google)
  Registered --> ProfileComplete: fill profile (gender, country, phone)
  ProfileComplete --> Applicant: choose course & apply
  Applicant --> Enrolled: payment captured / free seat approved
  Applicant --> Registered: payment failed / abandoned
  Enrolled --> Active: batch starts
  Active --> Completed: passed criteria
  Active --> Dropped: inactive 60 days / requested
  Active --> Suspended: policy violation
  Completed --> Alumni
  Dropped --> Active: re-activated
  Alumni --> Applicant: next course
```

## 6. Onboarding flows (summary)

- **Student:** Landing → choose course → sign up → profile (gender, country, phone, prior study) → payment → welcome screen (how to study, schedule, WhatsApp channel) → first lesson.
- **Teacher:** Invited by academic manager (email) → sign in → profile (bio, photo optional, sanad optional) → sign content licence → teacher dashboard tour.
- **Staff:** Invited by admin → sign in → set up 2FA → role-specific dashboard.
