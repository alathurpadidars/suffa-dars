# 21 · Operations and Support

## 1. Support desk

| Channel | For | Hours (IST) | Staffed by |
|---|---|---|---|
| **In-app "Help" form** (web + app) | Account, payment, access, technical issues | Answered daily | Support team (🟡 2–3 volunteers on rota) |
| **Help centre / FAQ** inside SUFFA | Self-service: sign-in, payment, how to study | 24/7 | Content editor |
| **WhatsApp Business number** (replies inside the platform's support inbox where possible) | Students who can't sign in at all | 7–10 PM IST, Thu–Sat longer | Support team |
| **Email** | Formal requests (refunds, data requests) | 48 h | Support + Finance |

Every request becomes a **ticket** (SYS-05) with category, priority, and owner. Malayalam first.

**Common issues runbook (for support agents):**

| Issue | What to do |
|---|---|
| OTP not received on WhatsApp | Ask to choose "Send by SMS"; check number format (+country code); check OTP logs (status only) in admin |
| Paid but no access | Find payment by Razorpay ID in admin; if captured and enrolment not active → "Re-sync payment" button; escalate to developer if it fails |
| Wrong gender/track at sign-up | Admin corrects after verifying via call (women's track: female staff where possible) |
| Video buffering | Suggest audio-only mode / lower quality; check status page |
| Wants refund | Create refund request; Finance approves per policy |
| Lost phone number | Verify identity via email/old number; admin moves account to new number (audited) |

## 2. Moderation

- TAs moderate lesson doubts and live chat; coordinators review reports daily.
- Hide → review → restore or remove with a note. Repeated abuse → warning → suspension (Academic manager decides).
- Women's track moderation by women staff where available.

## 3. Monitoring

| What | Tool | Alert to |
|---|---|---|
| Uptime (web, API, `/readyz`) | UptimeRobot / Better Stack | On-duty developer (WhatsApp/Telegram/email) |
| Errors | Sentry (web, API, worker, Flutter) | Module owner |
| Payments | Daily reconciliation job | Treasurer + payments owner |
| OTP spend / failure rate | Firebase usage and billing alert, WhatsApp dashboard + our metrics | Auth owner |
| Email delivery | Resend dashboard and webhooks: bounce rate (keep under 4%), spam complaints (under 0.08%), quota used ([24 §9](24-email.md#9-delivery-bounces-and-complaints)) | Auth owner + notifications owner |
| Video/live usage and cost | Cloudflare Stream (minutes delivered, **storage minutes left**) + LiveKit dashboards | Tech lead and media editor (monthly) |
| Dev server (during build blocks) | `docker compose ps`, last backup date, free disk | Dev server admin (weekly) |
| DB size, slow queries | Neon/host dashboard | Tech lead |
| Public status page | `status.<domain>` | Students |

## 4. On-call (light)

- One **on-duty developer per week**, rotating; backup named.
- Expected: check alerts each evening; respond to P0 within 2 hours during 7 AM–11 PM IST.
- Live class nights (from P2): live producer + on-duty developer reachable.

## 5. Incident process

| Severity | Example | Response |
|---|---|---|
| **P0** | Site down; payments failing; data leak | Start incident within 1 h; fix or roll back; notify students via status page/WhatsApp; post-mortem in 3 days |
| **P1** | Lessons not playing for many; OTP failing in one country | Same day |
| **P2** | One feature broken, workaround exists | Next build block |
| **P3** | Cosmetic | Backlog |

Steps: **detect → assign incident lead → stabilise (rollback/flag off) → communicate → fix → post-mortem** (`docs/incidents/YYYY-MM-DD-title.md`: what happened, impact, timeline, root cause, actions). Blameless.

**Data breach:** also inform the ADSA Executive immediately and follow legal notification duties ([19 §4](19-security-privacy-legal.md#4-privacy-dpdp-act-2023-and-good-practice)).

## 6. Runbooks (to be written with the scaffold)

| Runbook | Covers |
|---|---|
| `deploy.md` | Tagging, approving, verifying a release; rollback |
| `restore-database.md` | Restore from PITR / dump to staging, verify, promote |
| `rotate-secrets.md` | Razorpay, WhatsApp, Firebase service account, Cloudflare Stream token and signing key, LiveKit, AWS, Resend API key and webhook secret, auth secret |
| `dev-server.md` | Already written: [`infra/dev-server/README.md`](../infra/dev-server/README.md) (set up, add a developer, back up, move to another computer) |
| `razorpay-mismatch.md` | Reconciliation differences |
| `otp-outage.md` | SMS (Firebase) down: steer students to WhatsApp, email or Google sign-in; WhatsApp down: SMS; email (Resend) down or domain unverified: WhatsApp, SMS or Google ([24 §15](24-email.md#15-when-email-breaks)); notify students |
| `live-class-failure.md` | Teacher can't go live: backup laptop/hotspot, reschedule, notify |
| `new-batch.md` | Create batch, generate schedule, open admissions, Hijri override |
| `handover.md` | A lane or module changing hands, and the yearly Sha'ban review ([20](20-handover-and-maintenance.md#3-handover-and-the-yearly-review)) |
