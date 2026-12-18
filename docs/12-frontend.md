# 12 · Frontend (Next.js)

## 1. One app, four areas

`apps/web` is a single Next.js 16 App Router app, **written in TypeScript only** (`.ts` / `.tsx`, `strict` on, `allowJs` off; CI rejects `.js` and `.jsx` source files). Route groups:

```
apps/web/
├── app/
│   ├── [locale]/                     # ml | en (next-intl)
│   │   ├── (public)/                 # home, courses, teachers, about, faq, policies, verify
│   │   ├── (auth)/                   # sign-in, otp, profile completion
│   │   ├── (student)/learn/…         # dashboard, course, subject, lesson, schedule, doubts, results
│   │   ├── (teacher)/teach/…         # dashboard, classes, doubt inbox, grading
│   │   └── (admin)/admin/…           # users, academics, media, enrolments, finance, reports, settings
│   ├── api/                          # ONLY: Razorpay checkout helper redirects, health. No business logic.
│   └── layout.tsx
├── components/                       # app-specific components (by area)
├── lib/
│   ├── api.ts                        # typed API client from packages/contracts (server + client)
│   ├── auth.ts                       # session helpers (Firebase sign-in, our session cookie)
│   └── format.ts                     # money, dates (local + Hijri)
├── messages/ → packages/i18n
└── public/                           # icons, manifest (PWA)
```

> **Rule:** pages call the **Fastify API**; they never import `packages/db` ([ADR 0003](decisions/0003-api-owns-business-logic.md)).

## 2. Rendering strategy

| Area | Strategy | Why |
|---|---|---|
| Public pages | Static / cached (ISR, `use cache`) with revalidate on content change | SEO, speed, cheap |
| Course detail | Cached, revalidated when curriculum/batch changes (tag-based) | |
| Student / teacher portals | Dynamic Server Components with the user's session; client components only where interactive (player, forms) | Less JS on phones |
| Admin | Mostly client components (tables, forms) inside server-rendered shells | Rich interaction, few users |

## 3. Key libraries

| Need | Library |
|---|---|
| Styling | Tailwind CSS (logical properties for RTL) |
| Components | shadcn/ui (Radix) copied into `packages/ui` |
| Forms | react-hook-form + Zod resolvers (schemas from `packages/contracts`) |
| Data fetching (client) | TanStack Query for interactive screens |
| i18n | next-intl (ICU messages) |
| Video | Our own player (Vidstack or hls.js) on the Cloudflare Stream HLS manifest, with a signed token from the API; preload off |
| Phone OTP | Firebase JS SDK (`signInWithPhoneNumber` + invisible reCAPTCHA) for the SMS step only; the ID token is exchanged for our session |
| PDF viewing | Browser native viewer / `react-pdf` for inline |
| Dates | `Intl` + `packages/hijri` |
| Phone input | `libphonenumber-js` + country picker |
| PWA | Web app manifest + service worker (offline shell, push) |
| Analytics | Plausible/Umami script (privacy-friendly) |
| Errors | Sentry Next.js SDK |

## 4. Conventions

- **Server Components by default**; add `'use client'` only for interactivity.
- File names `kebab-case.tsx`; components `PascalCase`.
- No UI strings in code — `t('learning.player.audioOnly')`.
- Every form validates with the **same Zod schema** the API uses.
- Money shown via `formatMoney(amountMinor, currency, locale)`.
- Dates via `formatDate(dateUtc, { hijri: true, tz })`.
- Permission-based UI hiding is **only cosmetic** — the API enforces.
- Accessibility: use Radix primitives; test with keyboard; `lang`/`dir` on Arabic blocks.

## 5. Auth on the web

- Session cookie set by the API on the parent domain so `app.` and `api.` share it; every change sends the CSRF token ([ADR 0015](../decisions/0015-firebase-auth-for-all-sign-in.md)).
- **SMS OTP:** the sign-in page runs the Firebase phone flow, then posts the Firebase ID token to `/v1/auth/firebase/exchange`. After that the page signs out of Firebase; only our session is used ([ADR 0012](decisions/0012-firebase-phone-otp.md)).
- Middleware (`proxy.ts` in Next.js 16) redirects unauthenticated users from `(student)`, `(teacher)`, `(admin)` to sign-in, and users without profile completion to the profile step.
- Admin area also requires 2FA verified in the session.
- **Until sign-in exists**, the admin area (`/admin`), the student area (`/learn`) and `/sign-in` are a development-only preview: `next dev` shows them, and every production build answers 404 for those paths (checked in `proxy.ts` and the layouts, no password). The public pages work everywhere. The public website's course, fee and home pages read the catalogue from the real API on the server (`GET /v1/courses`), whatever `NEXT_PUBLIC_API_MODE` says. The other areas, and free classes, run on a browser-only mock of the API, behind the same interfaces as the real HTTP clients, switched by `NEXT_PUBLIC_API_MODE`. See [`apps/web/README.md`](../apps/web/README.md) for the switch and the endpoints the API needs to provide.

## 6. Testing

- Component tests with Vitest + Testing Library for complex components (player controls, OTP input, checkout).
- Playwright E2E for critical journeys ([09 §7](09-sdlc-and-workflow.md#2-testing-strategy)), run locally and in CI: `apps/web/e2e/`, `pnpm --filter @suffa/web test:e2e`.
- Visual check in **ml** and **en**, on 360 px width and desktop.
