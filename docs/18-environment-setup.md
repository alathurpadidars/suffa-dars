# 18 · Settings and accounts

The settings (environment variables) the code reads, and the outside accounts ADSA owns. To set up your laptop, follow [Run SUFFA on your laptop](run-on-your-laptop.md); the dev server is in [`infra/dev-server`](../infra/dev-server/README.md).

## 1. Environment variables

All variables are validated at start-up (`env.ts`). `.env.example` lists every one with a comment and **placeholder values only**. Real production values live only in the hosting providers' secret stores and the ADSA password manager. Development keys are shared through the password manager, never in chat.

| Variable | Used by | Development | Production |
|---|---|---|---|
| `DATABASE_URL` | api, worker | Your database on `suffa-dev` | Neon |
| `BETTER_AUTH_SECRET` | api | Any random 32+ bytes | Secret store |
| `APP_URL`, `API_URL` | web, api | `http://localhost:3000`, `http://localhost:4000` | Public URLs |
| `NEXT_PUBLIC_API_URL` | web (server and browser; written into the build, so set it before `pnpm build`) | `http://localhost:4000` | Public API URL |
| `NEXT_PUBLIC_API_MODE` | web | `mock` (sign-in, student area, admin and free classes on sample data in the browser; the website's course and fee pages always call the API) or `http` | Ignored: production always uses the API |
| `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE` | api, worker | `http://suffa-dev:9000`, `true` (MinIO) | Unset (Amazon S3) |
| `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | api, worker | `us-east-1`, `suffa-<name>`, shared dev key | `ap-south-1`, least-privilege IAM user |
| `EMAIL_PROVIDER`, `SMTP_URL` | api, worker | `smtp`, `smtp://suffa-dev:1025` (Mailpit) | `resend`, `SMTP_URL` unset |
| `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET` | api, worker | Empty (Mailpit needs no key) | Sending-only key and webhook signing secret of that environment ([24 §6](24-email.md#6-environments-and-keys)) |
| `EMAIL_FROM`, `EMAIL_REPLY_TO`, `EMAIL_ALLOWED_RECIPIENTS` | api, worker | `SUFFA Dev <dev@suffa.test>`, empty, your own address for a delivery test | Sender on the verified domain, the support mailbox; the allow-list **must be unset** in production |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_STREAM_API_TOKEN` | api, worker | Dev account | Production account |
| `CLOUDFLARE_STREAM_SIGNING_KEY_ID`, `CLOUDFLARE_STREAM_SIGNING_KEY_PEM` | api | Dev signing key | Production signing key |
| `CLOUDFLARE_STREAM_CUSTOMER_CODE`, `CLOUDFLARE_STREAM_WEBHOOK_SECRET` | api | Dev account | Production account |
| `VIDEO_STATUS_MODE` | worker | `poll` | `webhook` |
| `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT_JSON` | api, worker | `demo-suffa` with no service account while on the emulator; later `suffa-dev` | `suffa-prod` |
| `FIREBASE_AUTH_EMULATOR_HOST` | api | `localhost:9099` while on the emulator | Must be unset; the API refuses to start otherwise |
| `NEXT_PUBLIC_FIREBASE_*` (web config) | web | Emulator placeholders; later `suffa-dev` | `suffa-prod` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | api | Test OAuth client | Production client |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_OTP_TEMPLATE`, `WHATSAPP_APP_SECRET` | api | Meta test number | Verified business number |
| `OTP_TEST_MODE` | api | `true` | Must be `false`; the API refuses to start otherwise |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | api | Test keys | Live keys |
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` (phase 2) | api | Free Build project | Ship plan project |
| `SENTRY_DSN` | all | Empty | Per app |
| `FEATURE_FLAGS_DEFAULTS` | api | Optional JSON | Optional JSON |

The Firebase web config (`NEXT_PUBLIC_FIREBASE_*`) is public by design; the **service account JSON is a secret** and must never be committed. The Android app's `google-services.json` is ignored by git; each developer downloads the `suffa-dev` one from the Firebase console once that project exists.

## 2. Accounts (owned by ADSA, not by individuals)

> 🟡 **Assumption** (I2, I3).

| Account | Owner email | Admins (min. 2) | 2FA | Needed from |
|---|---|---|---|---|
| Google account for SUFFA (root identity) | `suffa.admin@<domain>` | Tech lead + ADSA Secretary | ✅ | Today |
| Password manager (Bitwarden Organisation) | same | Tech lead + ADSA Treasurer | ✅ | Today |
| GitHub organisation | same | Tech lead + mentor | ✅ required for all members | Today |
| **Tailscale** (tailnet for the team) | same | Project lead + tech lead | ✅ | Today |
| **Cloudflare** (Stream, later DNS): one **development** account and one **production** account | same | 2 | ✅ | Dev today, production before launch |
| **Firebase / Google Cloud**: projects `suffa-dev` and `suffa-prod`, Blaze plan with a budget alert | same | 2 | ✅ | **Later**: `suffa-dev` before the first real SMS test (≈ 26 Dec), production before admissions |
| Razorpay | entity | Treasurer + Tech lead | ✅ | KYC starts today (takes weeks) |
| Meta Business (WhatsApp) | entity | 2 | ✅ | Verification starts today (takes weeks) |
| **Resend** (email, [24](24-email.md)) | same | 2 | ✅ | Opened 16 Dec 2026; sending domain verified before the first real email |
| Google Play (and later Apple Developer) | entity (D-U-N-S) | 2 | ✅ | This week |
| Domain registrar | same | 2 | ✅ | This month |
| AWS (root locked away; IAM users/roles only) | same | 2 | ✅ | Before production |
| Vercel, Railway, Neon | same | 2 | ✅ | Before production |
| LiveKit Cloud | same | 2 | ✅ | Phase 2 |
| Sentry, Plausible/Umami, UptimeRobot | same | 2 | ✅ | Before production |

**Rules:** no personal email as owner; recovery codes printed and kept in a sealed envelope with the ADSA office; access reviewed every Sha'ban ([20](20-handover-and-maintenance.md)). Accounts already opened under a personal email (Cloudflare, Tailscale, and Resend if it was) should be moved to the ADSA email before production.
