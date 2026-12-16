# 0014 · Resend for transactional email

- **Status:** Accepted for the provider (the project lead opened the Resend account and asked for the setup on 16 Dec 2026). The details in points 2 to 6 are proposed with this ADR; merging its pull request accepts them
- **Date:** 2026-12-16 (Hijri: 1448-07-07)
- **Deciders:** SUFFA Online (project lead)
- **Related:** [ADR 0005](0005-better-auth.md), [ADR 0008](0008-sign-in-methods.md), [ADR 0007](0007-managed-hosting.md), [ADR 0010](0010-local-first-development.md), [ADR 0013](0013-no-redis-at-launch.md), Q7, Q9, G3, B4

## Context
SUFFA sends email for two jobs:

1. **Sign-in:** the email one-time code, one of the four sign-in methods required at launch ([ADR 0008](0008-sign-in-methods.md)), and invitations to teachers and staff.
2. **Notifications:** welcome, payment receipt and class reminders, next to WhatsApp and push (G3).

Until now the architecture said "Amazon SES (or Resend)" without deciding. Constraints:

- A volunteer student team builds and runs this. Fewer consoles and fewer permission systems is worth money.
- Production runs on Railway ([ADR 0007](0007-managed-hosting.md)). Railway **blocks outgoing SMTP on plans below Pro** and recommends an email service with an HTTPS API.
- Development is local-first ([ADR 0010](0010-local-first-development.md)): the dev server already runs **Mailpit**, which catches every email so that nothing reaches real people.
- A sign-in code must arrive within seconds, in Gmail, Outlook and Yahoo inboxes in India and the Gulf, and not in spam.
- The code is TypeScript only, and there is no Redis ([ADR 0013](0013-no-redis-at-launch.md)).

## Options considered
1. **Resend** (chosen)
   - For: one small dashboard; a typed TypeScript SDK; an HTTPS API (works on every Railway plan); sending-only API keys that can be locked to one domain; signed webhooks for delivered, bounced and complained; test addresses; a free plan (3,000 emails a month, 100 a day) that covers all of development.
   - Against: about **$20 a month** (Pro, 50,000 emails) once real students arrive, where SES would cost about $1; the account data, including message logs, is **stored in the United States** whatever sending region is chosen; no sending region in India (the nearest is Tokyo); one more vendor.
2. **Amazon SES** (the earlier default)
   - For: cheapest (about $0.10 per 1,000 emails); a Mumbai region; we will have an AWS account for S3 anyway.
   - Against: new accounts start in a sandbox and must ask AWS for production access; IAM users and policies, SNS topics for bounces, and suppression lists all have to be built and understood by students; no ready-made message log.
3. **Postmark, Brevo, Mailgun or SendGrid**
   - Comparable services. None is clearly better for us, and none has the project lead's account behind it.
4. **A Gmail or shared-hosting mailbox over SMTP**
   - Against: daily limits, no domain authentication under our control, blocked on Railway, and a suspended mailbox would stop every sign-in by email.

## Decision
1. **Resend sends all transactional email in staging and production.** Development keeps Mailpit.
2. The code talks to an **`EmailProvider` interface** in `apps/api/src/providers/email/` with two adapters: `resend` (HTTPS API, official `resend` SDK) and `smtp` (Mailpit). `EMAIL_PROVIDER` chooses. No module imports the Resend SDK directly.
3. Email is sent from a **subdomain kept only for transactional email**, with SPF, DKIM and DMARC. Open and click tracking stay **off**. Receiving is off.
4. Email sign-in uses Better Auth's **`emailOTP` plugin with a 6-digit code**, not magic links. A code works when the email is opened on another device and inside the Android app, and link scanners in some mailboxes open magic links before the student does.
5. **One sending-only API key per environment**, locked to the sending domain. A full-access key is used only by an admin during setup and is never stored in an application.
6. **Delivery status comes only from Resend's signed webhooks**, the same rule as payments and video ([`CLAUDE.md`](../../CLAUDE.md) rule 5).

The full plan is in [24-email](../24-email.md).

## Consequences
- **Easier:** no AWS sandbox request, no IAM work, one place to read why an email did not arrive, and the sign-in code can be built this week against Mailpit.
- **Costs more:** email moves from about $1 to about **$20 a month** in production (≈ ₹20,000 a year at ₹83.5 per dollar). The year-1 budget in [07-finance](../07-finance.md) has ₹6,000 for "S3, email, misc. SaaS", so this needs the project lead's confirmation with Q7.
- **Privacy:** Resend becomes a data processor that holds email addresses and message contents (including sign-in codes) in the United States. It is added to the processor list in [19](../19-security-privacy-legal.md), and dashboard access is limited to two admins with 2FA.
- **Must do next:** choose and verify the sending domain (it depends on Q9), publish the DNS records, create the per-environment keys, and write the `rotate-secrets` and `otp-outage` runbook entries.
- **Way out:** because of the interface in point 2, moving to SES later is one new adapter, new DNS records and no change in any module.
- **Revisit when:** email passes 50,000 a month, Resend's price or limits change, or a legal review asks for data to stay in India.
