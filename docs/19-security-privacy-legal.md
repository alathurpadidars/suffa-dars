# 19 · Security, Privacy and Legal

> Planning draft, not legal advice. Items marked ⚖️ need review by a lawyer or CA.

## 1. What we protect

| Asset | Why it matters |
|---|---|
| Students' personal data (names, phones, gender, country, DOB) | Privacy; women's-track sensitivity; DPDP Act |
| Payment records | Money, legal obligations |
| Paid lesson content | Teachers' work, income |
| Accounts with admin power | Can change grades, refund money, see data |
| SUFFA / Alathurpadi reputation | Trust of the community |

## 2. Threats and controls

| Threat | Control |
|---|---|
| Account takeover (student) | OTP rate limits, max 5 attempts, device list with "sign out others" |
| Account takeover (staff) | TOTP 2FA mandatory, short sessions, admin actions audited |
| OTP / SMS pumping fraud | Country allow-list, per-number/IP limits, spend alerts, CAPTCHA after repeated requests |
| Broken access control (seeing other batch/track) | Permission checks in services, scoped repositories, tests for forbidden cases in every module |
| Payment tampering | Server-side price calculation, Razorpay signature + webhook verification, idempotent processing |
| Video piracy | Signed, expiring URLs; referrer locks; per-student visible watermark; device limits |
| Injection / XSS | Drizzle parameterised queries; React escaping; strict Content-Security-Policy; sanitised rich text |
| Secret leaks | Secrets only in provider stores; GitHub secret scanning + push protection; `.gitignore`; rotation every year and on handover |
| Vulnerable dependencies | Dependabot, `pnpm audit` in CI, monthly upgrade day |
| Data loss | PITR + nightly encrypted dumps, monthly restore drill |
| Insider misuse | Least privilege, audit log of PII views, quarterly access review |
| Lost lab session | Short session lifetime for staff; "sign out everywhere" |

## 3. Security baseline checklist (before launch)

- [ ] HTTPS everywhere, HSTS
- [ ] Security headers via `@fastify/helmet` and Next.js config (CSP, frame-ancestors, referrer-policy)
- [ ] Cookies: `HttpOnly`, `Secure`, `SameSite=Lax`
- [ ] Rate limits on auth, OTP, doubts, uploads, payments
- [ ] Webhook signature verification for Razorpay, Cloudflare Stream, LiveKit, WhatsApp
- [ ] Firebase: SMS region policy set, App Check enforced, budget alert on, test phone numbers removed from `suffa-prod`
- [ ] Cloudflare Stream: every video requires signed URLs; allowed origins are our domains only
- [ ] `OTP_TEST_MODE=false` and no development keys in production
- [ ] All admin routes require 2FA-verified session
- [ ] Audit log for role changes, refunds, grade changes, PII views
- [ ] Backups configured and **one restore tested**
- [ ] Sentry scrubbing of PII
- [ ] Dependency scan clean of critical issues
- [ ] `security-review` (Claude Code) / manual review of auth and payments modules
- [ ] Incident contacts list ([21](21-operations-and-support.md))

## 4. Privacy (DPDP Act 2023 and good practice)

India's **Digital Personal Data Protection Act, 2023** and its Rules apply to personal data we process. Students in the Gulf, UK/EU and elsewhere may bring their own local laws into play. ⚖️

| Principle | What we do |
|---|---|
| **Notice and consent** | Clear privacy notice in Malayalam + English at sign-up; consent checkboxes for WhatsApp messages and data use; withdrawal possible in profile |
| **Purpose limitation** | Data used only for teaching, administration, payments, and (with consent) announcements |
| **Data minimisation** | Only fields in the profile list in [06 §4](06-database.md#4-tables-by-module); DOB for age check; no ID documents by default |
| **Children** | Under-18 needs verifiable guardian consent (🟡 [B3](00-open-questions.md#b-users-and-roles)) ⚖️ |
| **Rights** | Access/export and deletion requests from profile (USER-05); answered within 30 days |
| **Security** | Section 2 controls; encryption at rest (provider) and in transit |
| **Breach** | Incident process in [21](21-operations-and-support.md); notify affected users and authorities as the law requires ⚖️ |
| **Grievance officer** | Named person and contact on the privacy page (🟡 [L2](00-open-questions.md#l-legal-privacy-compliance)) |
| **Processors** | List of vendors (Vercel, Railway, Neon, AWS, Cloudflare, Google Firebase, LiveKit, Razorpay, Meta, Resend, Sentry) on the privacy page. Phone numbers used for SMS codes are processed by Google; email addresses and the emails we send are processed by Resend and stored in the United States ([24 §10](24-email.md#10-privacy-and-security)) |
| **Retention** | As in [06 §8](06-database.md#8-backups-and-data-retention) |

**Women's track extra care:** no profile photos, names hidden from other students in chat/forum, staff access logged.

## 5. Required public policies

Razorpay requires these on the website before activation (and they are good practice anyway):

| Policy | Key points (draft in `apps/web/content/policies/`) |
|---|---|
| **Terms of Use** | Who runs SUFFA, eligibility, account rules, acceptable use (no recording/sharing paid lessons), content licence, liability, governing law (India, courts at Malappuram ⚖️) |
| **Privacy Policy** | Data collected, purposes, processors, rights, retention, grievance officer |
| **Refund & Cancellation** | 🟡 Full refund within 7 days if < 3 lessons watched ([K3](00-open-questions.md#k-payments-pricing-finance)); how to request; timelines |
| **Contact Us** | Address (Alathurpadi Dars, Melmuri, Malappuram), email, WhatsApp support number, hours |
| **Shipping/Delivery** | "Digital service, access on enrolment" (Razorpay asks for it) |

## 6. Content and intellectual property

| Item | Rule |
|---|---|
| Lesson recordings | Teacher signs a **content licence** granting SUFFA rights to record, store, stream (and edit) for an agreed period; moral rights respected (🟡 [L1](00-open-questions.md#l-legal-privacy-compliance)) ⚖️ |
| Kitab texts | Use public-domain texts or texts the academic team typed; scans of printed editions only with publisher permission ([E2](00-open-questions.md#e-documents-notes-doubt-clearing-assessments)) |
| Quran text | From a verified digital mushaf source with its licence noted |
| Fonts | Open licences only (OFL): Anek Malayalam, Noto, Amiri, KFGQPC (check its licence) |
| Code | Owned by ADSA; contributors sign a simple contributor agreement; repository private (🟡) |
| Student submissions | Students keep rights; SUFFA may use them for assessment only |

## 7. Religious content safeguards

- All teaching content, quiz questions and doubt answers come from approved asatid.
- **No AI-generated religious content** in the product or marketing ([10 §4](10-ai-agent-setup.md#4-rules-for-using-ai-on-this-project)).
- Doubt answers labelled "in the context of this lesson"; personal fatwa requests referred appropriately.
- Mistakes found later: the academic manager can attach a correction note to a lesson.

## 9. Development environment security

Local-first development ([ADR 0010](decisions/0010-local-first-development.md)) keeps real data out of developers' hands by design:

| Rule | Why |
|---|---|
| **Seed and test data only** on the dev server and on laptops | A lost laptop or a shared lab machine then exposes nothing real |
| Production data is **never copied** to development; staging gets seed or anonymised data | Same |
| Dev server services listen on `127.0.0.1` and are shared through **Tailscale only** | Nothing is reachable from the dars Wi-Fi or the internet |
| One Tailscale account per person; removed the day someone leaves | Access follows the person |
| **Tailscale Funnel** only while testing a webhook, only towards a provider's test mode | Funnel makes a local API public |
| Development and production use **different accounts and keys** (Cloudflare, Firebase, Razorpay) | Test code cannot touch real lessons, users or money |
| Development keys live in the password manager; `.env` files are never committed or sent in chat | Hard rule 3 in `CLAUDE.md` |
| MinIO (no longer maintained upstream) is used **only** behind Tailscale with test files | Accepted risk for development only |
