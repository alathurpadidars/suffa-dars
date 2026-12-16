# 24 · Email (Resend)

✅ **Decided** (16 Dec 2026, [ADR 0014](decisions/0014-resend-transactional-email.md)): **Resend** sends SUFFA's email in staging and production. Development keeps **Mailpit** on the dev server, so no test ever reaches a real inbox.

> Nothing here is built yet. This page is the plan the `auth` owner (seat A) and the `notifications` owner (seat C) build from, and the checklist for the account setup. Section 12 shows what is done and what is waiting.

Words used on this page (SPF, DKIM, DMARC, transactional email) are explained in the [glossary](glossary.md).

## 1. What email is for

Email is the fourth sign-in channel (after WhatsApp, SMS and Google, [ADR 0008](decisions/0008-sign-in-methods.md)) and one of three notification channels (WhatsApp, push and email, [G3](00-open-questions.md#g-features-and-ux)).

| Email | Sent when | Owning module (seat) | Sent by | Phase |
|---|---|---|---|---|
| **Sign-in code** (email OTP) | A student or staff member chooses "Use email" | `auth` (A) | The API, at once | P1 |
| **Invitation** to a teacher or staff member | An academic manager or admin invites them | `users` (A) | The API, at once | P1 |
| **Welcome** after enrolment | `enrolment.activated` | `notifications` (C) | The worker | P1 |
| **Payment receipt** | `payment.captured`, which only a verified Razorpay webhook can raise | `notifications` (C) | The worker | P1 |
| **Class reminder** | 24 hours and 15 minutes before a session | `notifications` (C) | The worker | P1 |
| Doubt answered, results, certificates | Later phases | `notifications` (C) | The worker | P2+ |

Not part of this setup:

- **Support conversations.** People answer those from the support mailbox ([21](21-operations-and-support.md)).
- **Newsletters and marketing email** ([17](17-digital-marketing.md)). They follow different rules (consent, unsubscribe) and must never share a sending domain with sign-in codes. See section 9.

## 2. Decisions at a glance

| Topic | Decision | Why |
|---|---|---|
| Provider | Resend in staging and production, Mailpit in development | [ADR 0014](decisions/0014-resend-transactional-email.md) |
| How the code sends | Resend's **HTTPS API** through our own `EmailProvider` interface | Railway blocks SMTP below its Pro plan; the interface keeps the provider replaceable |
| Sign-in by email | A **6-digit code**, valid 10 minutes, 5 tries. No magic links | Works across devices and in the Android app; same behaviour as the WhatsApp code |
| Sending domain | A **subdomain used only for transactional email** | Protects the main domain's reputation; Resend recommends it |
| Authentication of the domain | SPF + DKIM, then DMARC from `p=none` to `p=reject` in steps | Gmail, Outlook and Yahoo expect all three |
| Tracking | Open and click tracking **off** | Privacy; tracking rewrites links, which looks like phishing in a sign-in email |
| API keys | One **sending-only** key per environment, locked to the domain | A leaked key can then only send from our domain and cannot read or change the account |
| Delivery status | Only from **signed Resend webhooks** | Same rule as payments and video |
| 🟡 Templates | [React Email](https://react.email) components, one layout, text from `packages/i18n` in ml + en | The team already writes React; proposal for seats A and C to confirm in the scaffold |
| 🟡 Sending region | Tokyo (`ap-northeast-1`), the nearest of Resend's four regions to India and the Gulf | Changing it later means deleting and re-adding the domain |

## 3. How an email travels

```mermaid
flowchart LR
  subgraph API[apps/api]
    SEC[auth: sign-in code<br/>users: invitation]
    EV[Other modules<br/>emit events]
    OB[(Outbox)]
    WH[POST /v1/webhooks/resend]
  end
  subgraph WK[apps/worker]
    JOB[send-email job]
  end
  EP{{EmailProvider}}
  SEC -- "direct: carries a secret" --> EP
  EV --> OB --> JOB --> EP
  EP -- "EMAIL_PROVIDER=smtp" --> MP[Mailpit<br/>development inbox]
  EP -- "EMAIL_PROVIDER=resend" --> RS[Resend API]
  RS --> IN[Inbox]
  RS -- "delivered, bounced,<br/>complained" --> WH
  WH --> LOG[(message_log)]
```

Rules:

1. **One door.** Every email leaves through `EmailProvider` in `apps/api/src/providers/email/`. Modules never import the `resend` SDK or `nodemailer`.
2. **Two paths.**
   - Emails that carry a **secret** (a sign-in code, an invitation link) are sent by the API directly. They are urgent, and the secret must not sit in a queue table.
   - Every other email goes through the outbox and the worker's `send-email` job, with retries and backoff ([13 §7](13-backend-api.md#7-background-jobs-pg-boss-appsworker)).
3. **The queue never carries a secret or a rendered email.** A job holds a template name, a locale and ids. The worker loads the data and renders the email when it sends.
4. **No double sending.** The job id is passed to Resend as the idempotency key, so a retried job cannot send the same email twice.
5. **Status comes from webhooks.** "Sent" in our log means Resend accepted it. "Delivered", "bounced" and "complained" are written only by the verified webhook (section 9).

```ts
// apps/api/src/providers/email/types.ts — sketch, not final code
export type EmailCategory = 'otp' | 'invitation' | 'welcome' | 'receipt' | 'reminder';

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;              // every email also has a plain-text part
  category: EmailCategory;   // sent to Resend as a tag, used in our log
  idempotencyKey?: string;   // the job id, for emails sent by the worker
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<{ providerMessageId: string }>;
}
```

`From` and `Reply-To` come from the environment (section 7), not from the caller. The worker is the same codebase as the API ([04 §6](04-architecture.md#6-monorepo-layout)), so both use the same adapter.

## 4. Sign-in with an email code

Better Auth's [`emailOTP` plugin](https://better-auth.com/docs/plugins/email-otp) does the work; we give it a function that sends the code.

```mermaid
sequenceDiagram
  participant S as Student (web or app)
  participant A as API (Better Auth)
  participant E as EmailProvider
  participant M as Inbox
  S->>A: POST /v1/auth/email-otp/send-verification-otp { email, type: "sign-in" }
  A->>A: Rate limits (IP, address)
  A->>A: Make a 6-digit code, store only its hash, valid 10 min
  A-->>S: 200 (same answer whether or not the address is known)
  A-)E: Send the code (not awaited)
  E-)M: "Your SUFFA code"
  S->>A: POST /v1/auth/sign-in/email-otp { email, otp }
  A->>A: Compare with the hash, count the try (max 5)
  A-->>S: Our session (cookie on web, bearer token in the app)
```

| Setting | Value | Note |
|---|---|---|
| `otpLength` | 6 | Same as the WhatsApp code |
| `expiresIn` | 600 seconds | Same 10 minutes as the WhatsApp code ([13 §5](13-backend-api.md#5-phone-sign-in-decided-adr-0008-adr-0012)); the plugin's default is 5 minutes |
| `allowedAttempts` | 5 | The limit already set in [19 §2](19-security-privacy-legal.md#2-threats-and-controls) |
| `storeOTP` | `hashed` | The plugin's default stores codes in plain text. We never store or log a code |
| `disableSignUp` | `false` | A new student may register with an email address |
| `sendVerificationOTP` | Calls `EmailProvider`, **not awaited** | Better Auth's advice: the answer then takes the same time whether or not the send works |
| Rate limit, per IP | 🟡 5 "send" requests per 10 minutes; 10 "verify" requests per 10 minutes | Better Auth `rateLimit.customRules` on the two paths |
| Rate limit, per address | 🟡 1 per minute, 5 per hour, 10 per day | Checked in our sender. Stops someone using our form to flood a stranger's inbox |
| Rate limit storage | 🟡 `database` | Exact across two API instances, and needs no Redis ([ADR 0013](decisions/0013-no-redis-at-launch.md)) |

More rules for the `auth` owner:

- Rate limiting is **off by default in development** in Better Auth. Turn it on in tests that check it.
- Behind Railway's proxy, tell Better Auth which header holds the real client IP (`advanced.ipAddress`). The default `X-Forwarded-For` can be set by the client.
- A successful code proves the address, so the user's `emailVerified` becomes true.
- An email address added later in the profile must be proved with a code before it can be used to sign in. Joining an email address to an account that started with a phone number happens only from inside the signed-in profile.
- Staff still need TOTP 2FA after the email code ([ADR 0008](decisions/0008-sign-in-methods.md)).
- The Android app uses the same two endpoints.
- Logs never contain the code or the full address ([13 §8](13-backend-api.md#8-errors-and-logging)).

```ts
// apps/api/src/core/auth.ts — sketch, not final code
emailOTP({
  otpLength: 6,
  expiresIn: 600,
  allowedAttempts: 5,
  storeOTP: 'hashed',
  async sendVerificationOTP({ email, otp, type }) {
    void sendOtpEmail({ email, otp, type }); // not awaited on purpose
  },
}),
```

## 5. The sending domain and its DNS records

Mail providers decide whether to trust an email by checking three things. All three are DNS records that we publish:

| Name | What it proves | In plain words |
|---|---|---|
| **SPF** | Which servers may send for the domain | "Amazon's mail servers, which Resend uses, are allowed to send for us" |
| **DKIM** | The email was signed by the domain's key and not changed on the way | A seal on every email; the public key sits in DNS |
| **DMARC** | What to do when SPF and DKIM fail, and where to send reports | "If it is not really from us, reject it, and tell us" |

**⏳ The sending domain is not chosen yet.** It depends on the domain question ([Q9](00-open-questions.md), row 8 of "Still needed from the project lead"). `TODO(lead): the sending domain`. Proposal: a subdomain of the domain ADSA already owns, so that work can start now, and a second sending domain on the new SUFFA domain once that is bought. The rest of this page writes `<sending-domain>`.

When the domain is added, Resend gives the exact records. They follow this pattern (names are shown in full; most DNS panels want only the part before the root domain):

| # | Type | Name | Value | For |
|---|---|---|---|---|
| 1 | TXT | `resend._domainkey.<sending-domain>` | The DKIM public key from Resend (`p=…`) | DKIM |
| 2 | MX | `send.<sending-domain>` | `feedback-smtp.<region>.amazonses.com`, priority 10 | Bounces come back here (the Return-Path) |
| 3 | TXT | `send.<sending-domain>` | `v=spf1 include:amazonses.com ~all` | SPF |
| 4 | TXT | `_dmarc.<sending-domain>` | `v=DMARC1; p=none; rua=mailto:<reports mailbox>` | DMARC, added by us, not by Resend |

**Always copy the values from the Resend dashboard**, never from this table. `TODO(lead): the mailbox that receives DMARC reports`.

**What the public DNS shows today** (checked 16 Dec 2026): `alathurpadidars.in` is on **Cloudflare DNS**. It has no MX record, no SPF record and no DMARC record, and none of Resend's usual record names exist yet. So nothing that sends or receives email for the dars today can be disturbed by this setup. A DMARC record for the root domain itself is ADSA's decision and is not part of this page.

**Adding the records on Cloudflare.** Resend offers two ways ([its Cloudflare guide](https://resend.com/docs/knowledge-base/cloudflare)):

1. **Automatic (recommended).** On the domain's page in Resend, press **Sign in to Cloudflare** and allow Resend to edit the zone's DNS. Resend adds records 1 to 3 itself. Only the person who owns the Cloudflare account can give this permission.
2. **Manual.** In Cloudflare open the zone, then DNS → Records → Add record, once per record. In the **Name** box leave out the root domain: for a sending domain `<sub>.alathurpadidars.in` type `resend._domainkey.<sub>` and `send.<sub>`. Set the MX priority to 10, and keep every record **DNS only**.

Record 4 (DMARC) is always added by hand: type TXT, name `_dmarc.<sub>`, content `v=DMARC1; p=none;` until a reports mailbox exists. Then press **Verify DNS Records** in Resend.

Rules for whoever edits the DNS:

- **Add, never change.** All four records live under the sending subdomain. Do not touch the root domain's existing MX, SPF or other records: they belong to the website and to any mailboxes ADSA already has.
- If the DNS is on Cloudflare, records must be **DNS only** (grey cloud), not proxied.
- Verification usually takes minutes. DNS can take up to 72 hours; after that, use "Restart verification" in Resend.
- **DMARC in steps:** start with `p=none` and read the reports for two weeks of real sending; then `p=quarantine`; then `p=reject` before admissions grow. Each step is one edit of record 4.
- `From` is `SUFFA Online Dars <no-reply@<sending-domain>>`. `Reply-To` is the support mailbox, so that a student who answers an email reaches a person. `TODO(lead): the support email address`.

## 6. Environments and keys

| Environment | Provider | Who receives | API key |
|---|---|---|---|
| **Local and shared demo** | `smtp` → Mailpit on the dev server (`http://suffa-dev:8025`) | Nobody. Mailpit catches everything | None needed |
| **Delivery test from a developer machine** (rare) | `resend` | Only addresses in `EMAIL_ALLOWED_RECIPIENTS`, and Resend's test addresses | `suffa-dev`, held by seat A |
| **Staging** (cloud, ≈ 1 Jan 2027) | `resend` | Only addresses in `EMAIL_ALLOWED_RECIPIENTS` (the team and UAT testers) | `suffa-staging` |
| **Production** | `resend` | Real users | `suffa-prod` |

Key rules:

- Every key is **sending access only** and **locked to the sending domain**. A full-access key exists only while an admin sets something up, and is deleted afterwards.
- A sending-only key cannot list or add domains, read logs or make other keys. That is the point of it, and it also means **domains and keys are managed in the Resend dashboard**, not by the application.
- Most developers never need a Resend key: daily work uses Mailpit.
- Keys live in the password manager and in the hosting provider's secret store. Never in git, chat, screenshots or issues. A key that has been pasted anywhere is **replaced**, not trusted.
- Rotation: create the new key, switch the secret, deploy, delete the old key. This goes into `rotate-secrets.md` ([21 §6](21-operations-and-support.md#6-runbooks-to-be-written-with-the-scaffold)).
- The Resend account follows the account rules in [18 §6](18-environment-setup.md#6-accounts-owned-by-adsa-not-by-individuals): ADSA-owned email, two admins, 2FA.

## 7. Environment variables

| Variable | Used by | Development | Staging and production |
|---|---|---|---|
| `EMAIL_PROVIDER` | api, worker | `smtp` | `resend` |
| `SMTP_URL` | api, worker | `smtp://suffa-dev:1025` (Mailpit) | Unset |
| `RESEND_API_KEY` | api, worker | Empty (only seat A sets it, for a delivery test) | Sending-only key of that environment |
| `RESEND_WEBHOOK_SECRET` | api | Empty | Signing secret of that environment's webhook |
| `EMAIL_FROM` | api, worker | `SUFFA Dev <dev@suffa.test>` | `SUFFA Online Dars <no-reply@<sending-domain>>` |
| `EMAIL_REPLY_TO` | api, worker | Empty | The support mailbox |
| `EMAIL_ALLOWED_RECIPIENTS` | api, worker | Your own address, for a delivery test | Staging: the team's addresses. Production: **must be unset** |

Start-up checks in `env.ts`:

- `EMAIL_PROVIDER=resend` needs `RESEND_API_KEY`; `smtp` needs `SMTP_URL`.
- In production the API refuses to start unless `EMAIL_PROVIDER=resend`, `RESEND_WEBHOOK_SECRET` is set and `EMAIL_ALLOWED_RECIPIENTS` is unset.
- Outside production, the `resend` adapter refuses any recipient that is not in `EMAIL_ALLOWED_RECIPIENTS` and is not one of Resend's test addresses.

[`.env.example`](../.env.example) lists these with placeholder values.

## 8. Templates

- **Where:** 🟡 each template is a React Email component next to the module that owns the message (`apps/api/src/modules/<module>/emails/`), all using one shared layout in `apps/api/src/providers/email/`. `pnpm email:dev` opens the preview.
- **Text:** never hard-coded. Subjects and bodies are keys in `packages/i18n` (`<module>.email.<template>.<element>`) in **ml + en**, and **ar** for users who use the Arabic interface. Use the `i18n-strings` skill.
- **Language:** the user's saved language; before a profile exists, the language of the screen that asked for the email.
- **Layout:** one column, large text, no images except the logo, works without images. `dir="rtl"` for Arabic. System fonts only (mail apps do not load web fonts), so Malayalam uses the device's font.
- **Every email has a plain-text part** with the same content.
- **Sign-in code email:** the code in large digits, how long it is valid, and "if you did not ask for this, ignore this email". No links and no buttons, so students learn that a SUFFA email never asks them to click to sign in.
- **No religious content in emails.** No Quran text, hadith or rulings ([`CLAUDE.md`](../CLAUDE.md) rules 1 and 2). Greetings are ordinary interface text and follow [11](11-ui-ux.md).
- **No personal data beyond what the email needs.** A receipt shows the payer's own details. A reminder shows the class and time, never other students.

## 9. Delivery, bounces and complaints

One webhook per cloud environment, created in the Resend dashboard:

| Item | Value |
|---|---|
| Endpoint | `POST /v1/webhooks/resend` |
| Verification | The `svix-id`, `svix-timestamp` and `svix-signature` headers, checked against `RESEND_WEBHOOK_SECRET` with `resend.webhooks.verify()` on the **raw body** (parsing it first breaks the signature) |
| Events | `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.complained`, `email.failed`, `email.suppressed` |
| Handling | Store the raw event once (unique on `svix-id`, because retries repeat it), answer 200 fast, update `message_log` in a job |

It gets its own row in the webhook table of [13 §6](13-backend-api.md#6-webhooks).

| Event | What we do |
|---|---|
| Delivered | Mark the log row delivered |
| Delayed | Nothing yet. The sign-in screen already offers WhatsApp and SMS |
| **Bounced** (the address does not exist) | Mark the address undeliverable, stop sending notifications to it, and show "we could not reach your email" in the profile |
| **Complained** (marked as spam) | Stop all notification email to that address at once |
| Failed or suppressed | Log with the reason; alert the owner if it is our fault (key, domain, quota) |

Things to watch ([21 §3](21-operations-and-support.md#3-monitoring)): Resend may **pause sending** if bounces pass **4%** or spam complaints pass **0.08%**. So:

- Check the address on the form (shape, and common typos such as `gmial.com`) before sending anything.
- Send reminders only to addresses that have received a sign-in code or have been confirmed.
- Never import a list of addresses and email it from this domain.
- **Marketing email is a separate project** with its own subdomain, consent and one-click unsubscribe.

The API allows 10 requests a second for the whole account. Class reminders for a large batch are therefore sent by the worker in small groups, not all at once.

## 10. Privacy and security

| Risk | Control |
|---|---|
| The API key leaks | Sending-only, domain-locked keys; one per environment; replaced as soon as one is exposed |
| Someone reads sign-in codes in the Resend dashboard | Dashboard access for two admins only, both with 2FA; codes expire in 10 minutes and work once |
| Our form is used to flood a stranger's inbox | Limits per address and per IP (section 4); CAPTCHA after repeated requests ([19 §2](19-security-privacy-legal.md#2-threats-and-controls)) |
| Someone sends fake "SUFFA" email | SPF + DKIM + DMARC moved to `p=reject` |
| A test email reaches a real person | Mailpit in development; the allow-list everywhere outside production |
| Personal data leaves India | Resend stores account data, message logs and contents **in the United States**, whatever the sending region. Resend is named as a processor on the privacy page ([19 §4](19-security-privacy-legal.md#4-privacy-dpdp-act-2023-and-good-practice)) ⚖️ |
| Women's-track privacy | Emails contain only the recipient's own data. Anyone with dashboard access can see recipient addresses, which is one more reason for two admins only |
| Tracking | No open or click tracking |

## 11. Limits and cost

Checked on Resend's pricing page on 16 Dec 2026. Prices change, so check again before upgrading.

| Plan | Price | Emails | Daily limit | Use |
|---|---|---|---|---|
| Free | $0 | 3,000 a month | **100 a day** | All of development and staging |
| Pro | $20 a month | 50,000 a month | None | Production, from the week admissions open |

Why production needs Pro: with 300 students (the budget's assumption, [07 §7](07-finance.md#7-year-1-budget-draft)), one class reminder to everyone is already 300 emails in a day, and about 8 classes a month with two reminders each is roughly 5,000 emails a month before any sign-in code or receipt.

Ways to stay smaller: send class reminders by email only to students who have no WhatsApp or who ask for email (notification preferences, NOTIFY-05).

⏳ **Budget:** Pro adds about **₹20,000 a year**. The year-1 budget has ₹6,000 for "S3, email, misc. SaaS". `TODO(lead): confirm with the budget (Q7)`.

## 12. Setup checklist and status

| # | Step | Who | Status |
|---|---|---|---|
| 1 | Resend account opened, with one sending-only API key | Project lead | ✅ 16 Dec 2026 |
| 2 | Decide the sending domain | Project lead | ⏳ `TODO(lead)` |
| 3 | Add the domain in the Resend dashboard (region Tokyo, tracking off, receiving off). It cannot be done with the existing key, which may only send | Project lead | ⏳ after 2 |
| 4 | Publish the DNS records of section 5 on Cloudflare ("Sign in to Cloudflare" in Resend, or by hand), plus the DMARC record | Whoever owns the Cloudflare account of `alathurpadidars.in` | ⏳ after 3 |
| 5 | Resend shows the domain as **verified** | Admin | ⏳ after 4 |
| 6 | Create the `suffa-dev` sending-only key, locked to the verified domain; **delete the key made on 16 Dec**, because it was shared in a chat | Project lead | ⏳ after 5 |
| 7 | Send one test email to a real inbox; check that SPF, DKIM and DMARC all show "pass" in the message headers | Admin | ⏳ after 5 |
| 8 | Move the account to the ADSA-owned email, add the second admin, turn on 2FA | Project lead | ⏳ before production |
| 9 | Staging: `suffa-staging` key, webhook, allow-list | Seat A | ⏳ ≈ 1 Jan 2027 |
| 10 | Production: `suffa-prod` key, webhook, Pro plan, DMARC `p=quarantine` | Seat A + project lead | ⏳ before 9 Jan 2027 |
| 11 | DMARC to `p=reject` | Seat A | ⏳ after two clean weeks of reports |

## 13. Build plan

Follows the week plan in [22 §12](22-modular-development-guide.md#12-who-builds-what-week-by-week).

| When | Seat | Work |
|---|---|---|
| Week 1–2 (to 24 Dec) | A | `EmailProvider` with the `smtp` and `resend` adapters and a fake for tests; env checks; Better Auth `emailOTP` with the settings of section 4; sign-in code template in ml + en; tests against Mailpit |
| Week 2 | D | Email sign-in screens in the app against the same endpoints |
| Week 3 (to 31 Dec) | A | Invitation email with `users`; per-address limits; domain verified and a real delivery test |
| Week 4 (to 7 Jan) | A | Staging and production keys; `/v1/webhooks/resend` with signature check and `message_log` updates |
| Week 5 (to 14 Jan) | C | `send-email` job; welcome and receipt emails |
| Week 6 (to 21 Jan) | C | Class reminders, sent in groups; bounce and complaint handling in the profile |

## 14. Testing

- **Unit and API tests** use an in-memory fake `EmailProvider` and assert on what it captured. CI never calls Resend.
- **End-to-end tests** read the sign-in code from Mailpit's HTTP API.
- **Forbidden cases to test:** a sixth wrong code is refused; an expired code is refused; a code for one address cannot sign in another; the send limit per address holds; a webhook with a bad signature is rejected; outside production an address that is not on the allow-list is refused.
- **Real delivery tests** use Resend's test addresses: `delivered@resend.dev`, `bounced@resend.dev`, `complained@resend.dev`, `suppressed@resend.dev`. Never invent addresses such as `test@example.com`: Resend rejects them, and elsewhere they bounce and hurt our reputation.

## 15. When email breaks

Goes into `otp-outage.md` ([21 §6](21-operations-and-support.md#6-runbooks-to-be-written-with-the-scaffold)):

| Sign | First check | Then |
|---|---|---|
| Nobody receives codes | Resend status page; our error log for 401, 403 or 429 from Resend | The sign-in screen steers students to WhatsApp, SMS or Google |
| 403 "domain is not verified" | The domain's page in Resend; did a DNS record change? | Restore the record, restart verification |
| 429 | Daily or monthly quota reached, or more than 10 requests a second | Upgrade the plan, or slow the reminder job |
| Emails land in spam | Message headers: do SPF, DKIM and DMARC say "pass"? | Fix DNS; check that links point to our own domain |
| Sending paused by Resend | Bounce or complaint rate | Stop reminders, clean the addresses, write to Resend support |

## Sources

Checked on 16 Dec 2026: Resend [pricing](https://resend.com/pricing), [domains](https://resend.com/docs/dashboard/domains/introduction), [regions](https://resend.com/docs/dashboard/domains/regions), [sending limits](https://resend.com/docs/knowledge-base/resend-sending-limits), [webhook verification](https://resend.com/docs/webhooks/verify-webhooks-requests), [webhook events](https://resend.com/docs/webhooks/event-types), [test addresses](https://resend.com/docs/knowledge-base/what-email-addresses-to-use-for-testing); Better Auth [email OTP](https://better-auth.com/docs/plugins/email-otp) and [rate limit](https://better-auth.com/docs/concepts/rate-limit); Railway [outbound networking](https://docs.railway.com/networking/outbound-networking).
