# 13 · Backend API (Fastify)

## 1. Structure

```
apps/api/
├── src/
│   ├── app.ts                 # builds the Fastify instance, registers core plugins + modules
│   ├── server.ts              # starts HTTP server
│   ├── env.ts                 # Zod-validated environment variables
│   ├── core/                  # cross-cutting plugins
│   │   ├── auth.ts            # Better Auth mount + request user
│   │   ├── permissions.ts     # can(user, permission, scope)
│   │   ├── errors.ts          # problem+json
│   │   ├── db.ts              # Drizzle client
│   │   ├── events.ts          # in-process event bus + outbox to pg-boss
│   │   ├── flags.ts           # feature flags
│   │   ├── audit.ts           # audit log helper
│   │   └── rate-limit.ts
│   ├── providers/             # adapters to outside services (swap-able)
│   │   ├── razorpay/
│   │   ├── cloudflare-stream/ # uploads, signed playback tokens, webhook
│   │   ├── livekit/           # live rooms, tokens, egress
│   │   ├── storage/           # S3 API: Amazon S3 in production, MinIO in development
│   │   ├── firebase/          # verify phone-OTP ID tokens (Admin SDK); FCM push
│   │   ├── whatsapp/          # OTP + notifications
│   │   └── email/             # EmailProvider: Resend in staging/production, Mailpit in development
│   └── modules/               # feature modules (see docs/04 §5)
│       ├── auth/ users/ curriculum/ batches/ enrolments/ payments/
│       ├── media/ learning/ live/ content/ notifications/ audit/
│       └── doubts/ assessments/ attendance/ finance/ certificates/ reports/
└── test/                      # helpers: test DB, factories, auth as role X
```

Core plugins used: `@fastify/helmet`, `@fastify/cors`, `@fastify/rate-limit`, `@fastify/sensible`, `@fastify/swagger` + `@fastify/swagger-ui`, `@fastify/multipart` (small files only), `fastify-type-provider-zod`.

## 2. Request lifecycle

```mermaid
flowchart LR
  R[Request] --> RL[Rate limit] --> AU[Auth: session/bearer → user] --> V[Zod validate] --> H[Route handler] --> S[Service: permission check + rules] --> RP[Repository: Drizzle] --> DB[(Postgres)]
  S --> EV[Emit event] --> OB[(Outbox)] --> W[Worker jobs]
  H --> RES[Zod-serialised response]
```

## 3. Authorisation

```ts
// service layer
await can(ctx.user, 'doubt.answer', { batchId: doubt.batchId }); // throws 403 problem+json
```

- Permissions are loaded once per request (`user_roles` → `role_permissions`), including scopes.
- Gender-track and batch scoping happen in repositories (`whereVisibleTo(ctx.user)`), with tests for "other track" and "other batch" access.
- Sensitive reads (women's profile data, payments) write an `audit_logs` entry.

## 4. Endpoint map (v1, initial)

| Area | Endpoints (examples) |
|---|---|
| Auth | `POST /v1/auth/firebase/exchange` (Firebase ID token from SMS OTP → our session), `POST /v1/auth/whatsapp/send-otp`, `POST /v1/auth/whatsapp/verify`, `POST /v1/auth/email-otp/send-verification-otp` and `POST /v1/auth/sign-in/email-otp` (Better Auth's email code, [24 §4](24-email.md#4-sign-in-with-an-email-code)), `GET /v1/auth/google`, `POST /v1/auth/sign-out`, `GET /v1/me` |
| Account | `GET /v1/me/account` (built: the signed-in account and its permissions; the first request of a new Firebase user creates it) |
| Profile | `GET/PATCH /v1/me/profile`, `GET /v1/me/devices`, `DELETE /v1/me/devices/{id}` |
| Catalogue | `GET /v1/courses`, `GET /v1/courses/{code}` (built: courses with subjects, plans and the next start day), `GET /v1/teachers` |
| Curriculum (staff) | `POST/PATCH /v1/subjects`, `POST /v1/subjects/{id}/modules:import` (CSV) |
| Batches (staff) | `POST /v1/batches`, `POST /v1/batches/{id}/schedule:generate`, `PATCH /v1/sessions/{id}` |
| Enrolment | `POST /v1/batches/{id}/applications`, `POST /v1/enrolments/{id}/checkout`, `GET /v1/me/enrolments` |
| Payments | `POST /v1/payments/verify`, `POST /v1/webhooks/razorpay`, `POST /v1/payments/{id}/refund-requests`, `GET /v1/me/receipts/{id}` |
| Learning | `GET /v1/me/learning` (dashboard), `GET /v1/sessions/{id}` (lesson + signed playback), `PUT /v1/sessions/{id}/progress` |
| Live | `GET /v1/me/schedule`, `POST /v1/sessions/{id}/live:start` (teacher), `POST /v1/sessions/{id}/live:end`, `GET /v1/sessions/{id}/live-token` (LiveKit token: enrolled + right track only), `POST /v1/sessions/{id}/live/speakers` (allow a student to speak) |
| Media (staff) | `POST /v1/media/uploads` (returns a Cloudflare Stream one-time upload URL, or a presigned storage URL for files), `POST /v1/webhooks/cloudflare-stream`, `GET /v1/media` |
| Doubts | `POST /v1/sessions/{id}/doubts`, `GET /v1/me/doubts`, `GET /v1/teach/doubts?status=open`, `POST /v1/doubts/{id}/answers` |
| Assessments | `GET /v1/quizzes/{id}`, `POST /v1/quizzes/{id}/attempts`, `POST /v1/attempts/{id}/submit` |
| Admin | `GET /v1/admin/users`, `POST /v1/admin/users/{id}/roles`, `GET /v1/admin/audit`, `GET/PUT /v1/admin/flags` |
| Finance | `GET /v1/finance/summary`, `POST /v1/finance/expenses`, `POST /v1/finance/expenses/{id}/approve` |
| Health | `GET /healthz`, `GET /readyz` |

## 5. Phone sign-in (decided: [ADR 0008](decisions/0008-sign-in-methods.md), [ADR 0012](decisions/0012-firebase-phone-otp.md))

Two ways to prove a phone number, one result: **our own session**.

```mermaid
flowchart TB
  START[Sign-in screen: phone number] --> CH{Student chooses}
  CH -- "Code by SMS" --> FBC[Firebase SDK in web / app<br/>sends and checks the code]
  FBC --> IDT[Firebase ID token]
  IDT --> EX[POST /v1/auth/firebase/exchange]
  EX --> VER{API verifies token with Firebase Admin SDK<br/>right project, not expired, phone present}
  VER -- no --> E401[401 problem+json]
  CH -- "Code on WhatsApp" --> WAS[POST /v1/auth/whatsapp/send-otp]
  WAS --> RL{Rate limits OK?<br/>per number, per IP, country allowed}
  RL -- no --> E429[429 problem+json]
  RL -- yes --> GEN[Generate 6-digit code, hash + store, TTL 10 min]
  GEN --> WA[WhatsApp authentication template]
  WA --> WAV[POST /v1/auth/whatsapp/verify]
  VER -- yes --> USER[Find or create OUR user by phone number]
  WAV --> USER
  USER --> SESS[Create our session: cookie on web, bearer token in app]
```

- **SMS OTP (Firebase):** the code is sent and checked by Firebase in the client. The API never sees the code; it receives a Firebase ID token, verifies it (`verifyIdToken`, with revocation check) and reads the `phone_number` claim. The Firebase user id is stored in `accounts` (provider `firebase-phone`) for reference only.
- **WhatsApp OTP (ours):** codes are generated by the API, **hashed** in the DB, never logged, and sent through an `OtpChannel` adapter (`send(phone, code, locale)`, `parseDeliveryWebhook()`).
- If WhatsApp delivery fails, the client offers SMS after 30 seconds.
- **Abuse controls:** Firebase SMS region policy, App Check (Play Integrity on Android, reCAPTCHA on web) and a budget alert; our own per-number and per-IP limits on the WhatsApp route and on the exchange endpoint.
- **Test mode:** development uses the **Firebase Auth emulator** on the developer's machine (`FIREBASE_AUTH_EMULATOR_HOST`), so no Google project is needed yet; later the `suffa-dev` project with Firebase test phone numbers (fixed codes, no SMS sent). For WhatsApp, code `000000` works for seeded test numbers when `OTP_TEST_MODE=true` (never in production).

## 6. Webhooks

| Source | Endpoint | Verification | Handling |
|---|---|---|---|
| Razorpay | `/v1/webhooks/razorpay` | HMAC SHA-256 with webhook secret | Store raw event (unique `event_id`), process idempotently, 200 fast; heavy work in jobs |
| Cloudflare Stream | `/v1/webhooks/cloudflare-stream` | `Webhook-Signature` header (HMAC SHA-256 with the webhook secret, time-stamped) + read the video's status from the API to confirm | Mark media asset ready or failed |
| LiveKit | `/v1/webhooks/livekit` | Signed JWT in `Authorization` header (LiveKit webhook receiver) | Participant join/leave → attendance; egress complete → import recording |
| WhatsApp (Meta) | `/v1/webhooks/whatsapp` | `X-Hub-Signature-256` | Delivery status for OTP & notifications |
| Resend | `/v1/webhooks/resend` | `svix-id`, `svix-timestamp`, `svix-signature` headers checked against the webhook's signing secret, on the raw body | Email delivered, bounced or marked as spam → `message_log`; stop emailing a bad address ([24 §9](24-email.md#9-delivery-bounces-and-complaints)) |

## 7. Background jobs (pg-boss, `apps/worker`)

| Job | Trigger | Notes |
|---|---|---|
| `send-email`, `send-whatsapp`, `send-push` | Events | Retries with backoff. The job holds a template name and ids, never a code or a rendered email; sign-in codes are sent by the API directly ([24 §3](24-email.md#3-how-an-email-travels)) |
| `receipt-pdf` | `payment.captured` | Store PDF in S3, email link |
| `class-reminders` | Cron every 5 min | 24 h and 15 min before sessions |
| `release-lessons` | Cron hourly | Publishes sessions whose `release_at` passed |
| `razorpay-reconcile` | Cron daily 02:00 IST | Compare payments/settlements |
| `inactive-students` | Cron weekly | Alert coordinators |
| `doubt-sla` | Cron hourly | Escalate > 72 h |
| `db-backup` | Cron nightly (production) | `pg_dump` → S3 (if host PITR not enough) |
| `import-live-recording` | `live.recording_ready` | Import the egress MP4 from our storage into Cloudflare Stream, link to module |
| `poll-video-status` | After an upload, when `VIDEO_STATUS_MODE=poll` (development) | Asks Cloudflare Stream until the video is ready, instead of waiting for a webhook |
| `cleanup` | Cron daily | Expired OTPs, sessions, voice notes past retention |

Events from modules are written to an **outbox table in the same transaction** as the change, then published to pg-boss — so we never "pay but not enrol" if the process crashes.

## 8. Errors and logging

- Errors: `{ type, title, status, detail, code, traceId }` (RFC 9457). `code` is stable and documented (e.g. `ENROLMENT_GENDER_MISMATCH`), so clients can translate it.
- Logs: pino JSON with `traceId`, `userId` (hashed for students), route, latency. Redact `authorization`, `cookie`, OTP, phone numbers.
- Sentry for exceptions with release tag.

## 9. API documentation

- OpenAPI generated from Zod schemas at build; served at `/docs` (staff-only in production).
- `packages/contracts` publishes the TS client; `apps/mobile` generates a Dart client from `openapi.json` in CI.

## 10. Development against the dev server

- `DATABASE_URL`, `S3_ENDPOINT` and `SMTP_URL` point at the dev server over Tailscale ([18](18-environment-setup.md)). Nothing in the code knows whether storage is MinIO or S3, or whether email goes to Mailpit or Resend ([24](24-email.md)).
- Webhooks need a public address: use Tailscale Funnel on your own machine while testing one, for those minutes only ([dev server guide](../infra/dev-server/README.md#5-webhooks-and-phones)), or the polling job for video.
- Outside services are always the **test** side in development: Razorpay test keys, the Firebase Auth emulator (later the `suffa-dev` project), the development Cloudflare account.
- No Redis: queue, sessions and rate limits use PostgreSQL and memory ([ADR 0013](decisions/0013-no-redis-at-launch.md)).
