# apps/web — SUFFA web app

Next.js 16 (App Router), strict TypeScript, Tailwind CSS 4, next-intl. See [docs/12-frontend.md](../../docs/12-frontend.md) for the whole plan.

**What works today.** There are three separate areas in one app, in the theme of the team's app design, "SUFFA app UI V12" (blue, green and navy; [docs/11 section 2](../../docs/11-ui-ux.md#2-brand-the-suffa-app-design-v12)):

| Area                          | Address      | Screens                                                                                                                                                                        |
| ----------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Website** (public)          | `/en`, `/ml` | Home (introduces SUFFA Online Dars), Courses, Course (with Apply), Free classes, Class, Sign in / Register                                                                     |
| **Student area** (as the app) | `/en/learn`  | My learning (my courses and free classes), Course, Lesson (player frame and Ask a doubt), My doubts (with answers), Profile (details, courses, receipts)                       |
| **Admin**                     | `/en/admin`  | Overview (counts, open doubts, recent payments, recent classes), Classes (list, add, edit, publish), Students (list, add, detail), Payments (read-only), Doubts (list, answer) |

All of it runs on a **development mock** of the API until the API's modules exist. The three areas share one mock database in the browser: a class that admin publishes as free appears on the website, a student who registers appears in admin, and an answer that admin gives appears in the student's My doubts.

## Run it

```bash
# once per machine (Node 26 LTS from .nvmrc; Node 25+ no longer ships Corepack)
npm install -g corepack@latest
corepack enable

# from the repository root
pnpm install
pnpm dev                         # web on http://localhost:3000 (turbo runs every app's dev)
# or only this app:
pnpm --filter @suffa/web dev
```

Open **http://localhost:3000/en** (website), **/en/sign-in** (any 6-digit code works in the mock), **/en/learn** (student area) and **/en/admin** (admin). Malayalam is `/ml/…`, which shows English text until it is translated ([packages/i18n/NEEDS_TRANSLATION.md](../../packages/i18n/NEEDS_TRANSLATION.md)).

| Command (from the root)              | What it does                                                                                                                                                                                                                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --filter @suffa/web test`      | Unit tests (Vitest): the mocks (including the women's-track privacy rule), HTTP adapter, list, form and phone helpers                                                                                                                                                |
| `pnpm --filter @suffa/web test:e2e`  | Browser tests (Playwright) at desktop and 360 px phone sizes. They start their own `next dev` on port 3100, so **stop any `pnpm dev` first**: Next allows one dev server per folder. The first time, run `pnpm --filter @suffa/web exec playwright install chromium` |
| `pnpm --filter @suffa/web typecheck` | `next typegen` (route types), then `tsc`                                                                                                                                                                                                                             |
| `pnpm --filter @suffa/web build`     | Production build                                                                                                                                                                                                                                                     |

## Who can open what

There is no sign-in API yet (auth module, seat A). Until there is:

- The **website** pages are public everywhere.
- **`/admin`, `/learn` and `/sign-in`** open only in `next dev`. In a production build every such path answers **404** before any of its code runs (`proxy.ts`), and again in the layouts. On the website, the Sign in, Register and Apply buttons are hidden there ("Registration opens soon"). There is no password, and no unprotected page is ever deployed.

Both checks call `isPreviewAvailable()` in [lib/preview-access.ts](lib/preview-access.ts). Replace it with real session and permission checks (see below), then delete it.

## Where the data comes from

Each area talks to one interface, which has two adapters, chosen by `NEXT_PUBLIC_API_MODE` ([lib/api/mode.ts](lib/api/mode.ts)):

| Interface                                                                | Used by                                                                                         | HTTP adapter                                                                        |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `SiteApi` ([lib/api/site.ts](lib/api/site.ts))                           | website                                                                                         | [site.http.ts](lib/api/site.http.ts)                                                |
| `LearnerApi` ([lib/api/learner.ts](lib/api/learner.ts))                  | sign-in, student area                                                                           | [learner.http.ts](lib/api/learner.http.ts)                                          |
| `AdminApi` ([lib/api/admin.ts](lib/api/admin.ts))                        | admin: students, payments, doubts, overview                                                     | [admin.http.ts](lib/api/admin.http.ts)                                              |
| `AdminClassesApi` ([lib/api/admin-classes.ts](lib/api/admin-classes.ts)) | admin: classes                                                                                  | [admin-classes.http.ts](lib/api/admin-classes.http.ts)                              |
| `StudentApi` ([lib/api/student.ts](lib/api/student.ts))                  | admissions: sign-in session, email codes, profile, privacy policy, enrolment, payment (#36–#38) | [student.http.ts](lib/api/student.http.ts) (no mock: always the API on your laptop) |
| `StaffApi` ([lib/api/staff.ts](lib/api/staff.ts))                        | super admin admissions: users, enrolments, payments, enrol by hand, audit log (#39)             | [staff.http.ts](lib/api/staff.http.ts) (no mock: always the API on your laptop)     |

| `NEXT_PUBLIC_API_MODE`                   | What happens                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| unset or `mock` (default in development) | [lib/api/mock/](lib/api/mock/): **development only.** One JSON document in this browser's `localStorage`, so changes survive a refresh. Starts from sample data where every title and name starts with "Sample". It applies the API's rules with the shared schemas. A yellow strip marks every page; in admin it also offers _Reset sample data_, _Remove all classes_, _This admin may see the women's track_ and _Make saving fail_. |
| `http`                                   | Calls the Fastify API at `NEXT_PUBLIC_API_URL` with the session cookie. **Always used in production builds**, whatever the setting.                                                                                                                                                                                                                                                                                                     |

To switch, copy [.env.example](.env.example) to `.env.local` and change the values. Never commit `.env.local`.

Moving to the real API one area at a time (#40): with `http`, the **courses and plans** come from the API. In `next dev`, the free classes still come from the sample data, because the API has no classes yet ([lib/api/site.ts](lib/api/site.ts)).

What is sample data in the mock: the courses and their 3, 6 and 12-month plans (the prices of decision log D-04; sample payments use a ₹1.00 placeholder), course summaries (`TODO(academic)`), students, payments, doubts and answers. None of it is real, and none of it is academic content.

## File map

```
app/[locale]/layout.tsx                 html, fonts, shared strings for the browser
app/[locale]/(public)/…                 website: home, courses, free-classes, classes/[id]
app/[locale]/(auth)/sign-in/            sign-in and registration, in the website's frame
app/[locale]/(student)/learn/…          student area: home, courses/[code], classes/[id], doubts, profile
app/[locale]/(admin)/admin/…            admin: overview, classes, students, payments, doubts
proxy.ts                                locale prefix; 404 for /admin, /learn, /sign-in outside development
components/site/                        website header, footer, home sections, course and class pages, sign-in flow
components/learn/                       student shell (tab bar on phones) and sign-in gate, class list, lesson, doubts, profile
components/admin/                       admin shell (navy sidebar), lists, forms, detail pages
components/brand/                       V12 pieces: hero with wave, flowing waves, course band, subject cover
assets/brand, assets/covers             the V12 leaf icon and the subject covers (placeholders, TODO(media))
components/labels.tsx, states.tsx       badges and loading / error / empty states shared by all areas
lib/site, lib/learn, lib/admin          TanStack Query hooks per area; a change in one area refreshes the others
lib/admin-classes/                      class list and form helpers
lib/api/                                interfaces, HTTP adapters, ApiError, the development mock
lib/countries.ts                        country list, phone numbers to E.164
e2e/                                    browser journeys (class publishing; register, ask, answer; add student; privacy)
```

Shared code: request and response schemas in [packages/contracts](../../packages/contracts), strings in [packages/i18n](../../packages/i18n) (`common`, `site`, `auth`, `learn`, `admin`, `media`), and components and colours in [packages/ui](../../packages/ui).

## For the backend developers: connecting the real API

Every request and response shape is a Zod schema in `packages/contracts/src/`. Use the same schemas in Fastify, so both sides apply the same rules. Everything here is **proposed**: change it in the contracts package, and both sides follow.

**Website** (`catalogue.ts`, public):

| Endpoint                      | Response                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| `GET /v1/courses`             | `{ items: Course[] }`: what a student can apply for (an open batch, or a free series) |
| `GET /v1/courses/{code}`      | `Course`, or 404 `COURSE_NOT_FOUND`                                                   |
| `GET /v1/classes?access=free` | `{ items: PublicClass[] }`, published free classes, newest first                      |
| `GET /v1/classes/{classId}`   | `PublicClass` (published only), or 404                                                |

**Sign-in and student** (`learner.ts`, `doubts.ts`, `payments.ts`; session cookie):

| Endpoint                                   | Body → response                                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `POST /v1/auth/code`                       | `SendCodeRequest` (WhatsApp / SMS phone, or email) → `SendCodeResponse`. SMS goes through Firebase (ADR 0012).       |
| `POST /v1/auth/code/verify`                | `VerifyCodeRequest` → `{ result: signed_in \| needs_profile }`, and sets the session cookie                          |
| `PUT /v1/me/profile`                       | `CompleteProfileRequest` → `Me` (creates the account after `needs_profile`)                                          |
| `GET /v1/me`, `POST /v1/auth/sign-out`     | `Me` or 401 `SIGNED_OUT`                                                                                             |
| `GET /v1/me/learning`                      | `LearningResponse`: my courses with their classes (`canWatch`), and free classes                                     |
| `GET /v1/me/classes/{classId}`             | `Lesson` with a signed playback URL, or 403 `CLASS_LOCKED`                                                           |
| `POST /v1/courses/{courseId}/applications` | → `Enrolment`: active for a free course, `pending_payment` for a paid one. 400 `WRONG_TRACK`, 409 `ALREADY_ENROLLED` |
| `POST /v1/classes/{classId}/doubts`        | `AskDoubtRequest` → `StudentDoubt` (only for a class the student can watch)                                          |
| `GET /v1/me/doubts`, `GET /v1/me/receipts` | `{ items: StudentDoubt[] }`, `{ items: Receipt[] }`                                                                  |

**Admin** (`admin.ts`, `students.ts`, `payments.ts`, `doubts.ts`, `media.ts`; staff session):

| Endpoint                                                       | Permission                                  | Body → response                                                                     |
| -------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------- |
| `GET /v1/admin/me`                                             | any staff                                   | `StaffMe` with `permissions`                                                        |
| `GET /v1/admin/overview`                                       | `student.view`                              | `AdminOverview` (`students.women` is null without `women_track.view`)               |
| `GET /v1/admin/students`, `/{id}`                              | `student.view`                              | `{ items: AdminStudent[] }`, `AdminStudent`                                         |
| `POST /v1/admin/students`                                      | `student.create`                            | `CreateStudentRequest` → `AdminStudent` (201). 409 `PHONE_TAKEN`, 400 `WRONG_TRACK` |
| `GET /v1/admin/payments`                                       | `payment.view`                              | `{ items: AdminPayment[] }`, newest first. Read-only                                |
| `GET /v1/admin/doubts`, `/{id}`                                | `doubt.view`                                | `{ items: AdminDoubt[] }`, `AdminDoubt`                                             |
| `PUT /v1/admin/doubts/{id}/answer`                             | `doubt.answer`                              | `AnswerDoubtRequest` → `AdminDoubt`                                                 |
| `GET/POST /v1/admin/classes`, `GET/PUT /v1/admin/classes/{id}` | `class.edit` (+ `class.publish` to publish) | `SaveAdminClassRequest` → `AdminClass`                                              |
| `GET /v1/admin/subjects`                                       | `class.edit`                                | `{ items: SubjectOption[] }`                                                        |

Rules the API must enforce (the screens check some of them too, only for convenience):

- **Women's track** (CLAUDE.md rule 6): without `women_track.view`, the API never returns a women's-track student, payment or doubt, answers **404 (not 403)** for one by id, and refuses to create one. Filter in the repository, and port the test in [lib/api/mock/admin.mock.test.ts](lib/api/mock/admin.mock.test.ts).
- **Tracks**: a student applies only to a course for their track (`audience` men, women or all).
- **Payments** (rules 4 and 5): amounts are integer paise (`amountMinor`). An enrolment becomes active only from Razorpay's verified webhook, never from the browser. This web app has no payment screen yet.
- **Doubts**: an anonymous doubt never shows the student's name to staff (`askedBy: null`). Only permitted staff answer.
- **Classes**: a draft needs only a title; publishing needs a title, a subject, an access level and a valid media reference. Stream status comes from the verified webhook.

Errors are RFC 9457 `application/problem+json` with `code`. On a 400, add `errors: [{ field, code }]`, which the forms show at the right field. The browser sends `credentials: 'include'`, so the API must allow the web origin with credentials.

When the API is ready:

1. Set `NEXT_PUBLIC_API_MODE=http` and `NEXT_PUBLIC_API_URL=http://localhost:4000` in `.env.local`, and run the e2e journeys by hand.
2. Replace `isPreviewAvailable()` with session checks: for `/admin`, signed in, 2FA verified and the right permission from `GET /v1/admin/me`; for `/learn`, a student session. Redirect signed-out users to sign-in in `proxy.ts`. Remove the `enabled` guard in `useMe()` (lib/learn/queries.ts).
3. Delete `lib/api/mock/`, the dev banner and notice, and the `NEXT_PUBLIC_API_MODE` switch.

Not built yet: payment checkout (Razorpay), real video playback (Cloudflare Stream, `TODO(media)`), Google sign-in (`TODO(auth)`), notes and PDFs, live classes and schedule, quizzes, certificates, and Hijri dates (`TODO(hijri)`).
