# 18 · Environment Setup

✅ **Decided** (11 Dec 2026, [ADR 0010](decisions/0010-local-first-development.md)): **develop locally, switch to the cloud for production.** One computer at the dars is the **dev server** for the database and file storage. Everyone reaches it over **Tailscale**.

> The code is not scaffolded yet. Commands below describe the **planned** setup; the scaffold PR must make them true and update this page. The dev server part is real today: see [`infra/dev-server`](../infra/dev-server/README.md).

## 1. The picture

```mermaid
flowchart LR
  subgraph Dev1[Developer laptop / lab machine]
    WEB[Next.js web :3000]
    API[Fastify API :4000]
    WRK[Worker]
  end
  subgraph Phone[Test phone]
    APP[Flutter app]
  end
  subgraph Server[Dev server 'suffa-dev']
    PG[(PostgreSQL<br/>one database per developer)]
    MN[(MinIO<br/>one bucket per developer)]
    MP[Mailpit<br/>test email inbox]
  end
  API -- Tailscale --> PG
  API -- Tailscale --> MN
  WRK -- Tailscale --> MP
  APP -- Tailscale --> API
  API --> CF[Cloudflare Stream<br/>dev account]
  WEB --> FB[Firebase Auth emulator, local<br/>suffa-dev project later]
  APP --> FB
  RZ[Razorpay test mode] -. "webhook via Tailscale Funnel" .-> API
```

| Where | What runs there |
|---|---|
| **Your machine** | The code: web, API, worker (`pnpm dev`), and the Flutter app if you are the mobile developer |
| **Dev server** (`suffa-dev`) | PostgreSQL 18, MinIO (S3-compatible storage), Mailpit. Seed and test data only |
| **Cloud, development side** | Cloudflare Stream dev account and Razorpay test mode. Firebase comes **later**: until the `suffa-dev` project exists, phone sign-in uses the Firebase Auth emulator on your own machine |
| **Cloud, production** | Everything real. Set up about two weeks before admissions open ([04 §9](04-architecture.md#9-hosting-and-environments)) |

## 2. Ways to develop

| Option | Best for | Needs |
|---|---|---|
| **A. Your machine + dev server** (default) | Personal laptops and lab machines, even with 4 GB RAM | Git, Node, pnpm, Tailscale. No Docker |
| **B. Everything on your laptop** | Working offline or away from the dars | Option A's tools + Docker (8 GB RAM+). Run [`infra/dev-server/docker-compose.yml`](../infra/dev-server/docker-compose.yml) yourself and use `localhost` instead of `suffa-dev` |
| **C. Flutter (mobile)** | The Android developer | Flutter via FVM, Android Studio + emulator or a real phone, plus option A |

> **Lab safety:** on shared lab computers, use your own operating-system account or a separate browser profile, never tick "remember me", sign out of GitHub, Tailscale and the password manager when leaving, and delete your `.env` file from the machine if others can read your files.

🟡 Lab machines need Tailscale and Node installed once by whoever administers the lab ([R3](00-open-questions.md#r-local-first-development-and-the-11-dec-evening-decisions)).

## 3. Prerequisites

| Tool | Version | Install |
|---|---|---|
| Git | latest | git-scm.com |
| Node.js | **26 LTS** (pinned in `.nvmrc`) | `fnm` or `nvm` |
| pnpm | pinned in `package.json` `packageManager` | `npm install -g corepack@latest`, then `corepack enable` (Node 25 and later no longer include Corepack) |
| Tailscale | latest | tailscale.com/download, sign in with **your own** account after the admin invites you |
| VS Code | latest | + extensions: Biome, Tailwind CSS IntelliSense, Mermaid preview, Flutter, Dart, GitHub PRs |
| Docker (option B only) | Desktop, OrbStack or Podman | for a private PostgreSQL, MinIO and Mailpit |
| Flutter (option C) | pinned in `.fvmrc` | `dart pub global activate fvm && fvm install` |

## 4. First run (planned)

```bash
# 0. Once: accept the Tailscale invitation, install Tailscale, sign in
ping suffa-dev                  # must answer before you continue

# 1. Code
git clone https://github.com/NavarMP/suffa-dars.git
cd suffa-dars
npm install -g corepack@latest   # once per machine: Node 26 does not include Corepack
corepack enable && pnpm install

# 2. Settings
cp .env.example .env
#    paste the lines from the settings file the dev server admin sent you
#    (DATABASE_URL, S3_*, SMTP_URL), then the shared development keys from the password manager

# 3. Database and run
pnpm db:migrate && pnpm db:seed
pnpm dev                        # web http://localhost:3000, api http://localhost:4000
```

- Sign in locally with a seeded email (the code arrives in Mailpit at `http://suffa-dev:8025`) or by phone through the **Firebase Auth emulator** (`firebase emulators:start --only auth --project demo-suffa`; the code appears in its log, no SMS is sent). Once the `suffa-dev` Firebase project exists, Firebase test phone numbers work too.
- Your database and bucket are **yours**. `pnpm db:reset` drops and rebuilds your database from migrations and seed.
- The dev server admin adds a new developer with one command; see [`infra/dev-server`](../infra/dev-server/README.md#3-add-a-developer).

**Testing on a real phone:** install Tailscale on the phone with your own account, run `tailscale serve --bg 4000` on your machine, and point the app at the HTTPS address it prints.

**Testing a webhook:** run `tailscale funnel 4000` on your own machine, put the printed address in the provider's *test* settings, and stop Funnel when done. Your whole local API is on the internet while it runs, so keep it to the minutes of the test; the [dev server guide](../infra/dev-server/README.md#5-webhooks-and-phones) shows how to publish only the webhook path.

## 5. Environment variables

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

## 6. Accounts (owned by ADSA, not by individuals)

> 🟡 **Assumption** ([I2](00-open-questions.md#i-technology-and-infrastructure), [I3](00-open-questions.md#i-technology-and-infrastructure)).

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

## 7. Branches and environments

| Branch / tag | Runs where |
|---|---|
| Your branch | Your machine, against your own database |
| Pull request | CI only (lint, types, tests against a throwaway PostgreSQL). No preview deployment |
| `main` | Shared demo on the dev server; from ≈ 1 Jan 2027 also cloud **staging** |
| Tag `vYYYY.MM.N` | Production (manual approval) |

See [09-sdlc-and-workflow](09-sdlc-and-workflow.md#8-environments-and-releases).

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `ping suffa-dev` fails | Tailscale not connected, or the dev server is asleep or off. Ask in the team channel |
| `pnpm` version mismatch, or `corepack` not found | `npm install -g corepack@latest`, `corepack enable`, then reinstall |
| `password authentication failed` for the database | Ask the dev server admin for a new settings file |
| Migrations fail after pulling `main` | `pnpm db:reset` (rebuilds **your** database) |
| Upload fails with `SignatureDoesNotMatch` | For MinIO, `S3_FORCE_PATH_STYLE=true` and `S3_REGION=us-east-1` |
| SMS OTP not arriving locally | Expected: no SMS is sent in development. Read the code from the Firebase Auth emulator's log |
| Video stays "processing" locally | `VIDEO_STATUS_MODE=poll` and the worker must be running |
| Malayalam shows boxes | Fonts not loaded; run `pnpm dev` again, check `next/font` config |
| Flutter build fails after pull | `fvm flutter clean && fvm flutter pub get` |
| Phone cannot reach your API | Tailscale on the phone signed in with your account, and `tailscale serve --bg 4000` running |
