# 23 · Start Here: day one and week one

**Development started on Friday 11 Dec 2026 (2 Rajab 1448).** The first class is on 1 Ramadan 1448 (≈ Monday 8 Feb 2027): 59 days. Code freeze is 4 Feb. This page says exactly what to do first, seat by seat. The reasons behind it are in the [modular development guide](22-modular-development-guide.md).

## 1. The order of work

```mermaid
flowchart LR
  S[Assign the 4 seats] --> T[Everyone on Tailscale<br/>with own database]
  T --> A1[Seat A: bare workspace PR<br/>first 2 hours]
  A1 --> A2[Seat A: CI + API core]
  A1 --> B[Seat B: schema + curriculum seed]
  A1 --> C[Seat C: web shell + i18n + UI kit]
  S --> D[Seat D: Flutter scaffold<br/>does not wait for anyone]
  A2 --> SY[Thursday 17 Dec sync:<br/>foundation ready]
  B --> SY
  C --> SY
  D --> SY
```

Only one thing blocks everyone: the **bare workspace** from seat A. It must be merged within the first two hours, before it is polished. Everything else happens in parallel.

## 2. Before anyone writes code (tonight, about 45 minutes, together)

- [ ] **Assign the four seats** ([22 §2](22-modular-development-guide.md#2-the-four-seats)). Write the names in that table and open the first pull request with it.
- [ ] Everyone has a **GitHub account with two-factor sign-in** and access to the repository.
- [ ] The dev server admin limits what tailnet members can reach **before** inviting anyone ([dev server guide §2.3](../infra/dev-server/README.md#23-limit-what-members-can-reach-do-this-before-you-invite-anyone)).
- [ ] Everyone **accepts the Tailscale invitation**, installs Tailscale, signs in with their own account, and gets an answer from `ping suffa-dev`.
- [ ] The dev server admin runs `./scripts/add-developer.sh <name>` for each developer and sends each settings file, with the shared storage key file, privately ([dev server guide](../infra/dev-server/README.md)).
- [ ] Everyone installs **Git, Node 26, pnpm** (`corepack enable`) and **VS Code** with the Biome extension. Seat D also installs Flutter (FVM) and Android Studio.
- [ ] Everyone reads [`CLAUDE.md`](../CLAUDE.md) (5 minutes) and the [ten rules](22-modular-development-guide.md#3-ten-rules).
- [ ] One **team channel** for the daily "done / next / blocked" line.
- [ ] A shared **password manager** organisation exists, and no key is ever sent in the channel.
- [ ] `main` is protected: pull request required, one review.

## 3. The project lead's list for today (no code)

These take days or weeks to be approved. Starting them today matters more than any line of code.

| Start today | Why it cannot wait | Needs |
|---|---|---|
| **Razorpay** account and KYC | Admissions open ≈ 9 Jan and cannot take money without it | The legal entity's PAN and bank account ([Q3](00-open-questions.md)) |
| **Meta Business verification** → WhatsApp Business Platform → authentication template | WhatsApp OTP is required at launch; verification takes weeks | Entity documents, a phone number not used on WhatsApp |
| **Google Play Console** account | A new personal account needs a 14-day closed test with 12 testers before release | Decide the account owner ([H3](00-open-questions.md#h-mobile-app-flutter)) |
| **Android application ID**: `in.alathurpadidars.suffa` (default accepted 11 Dec) | It can never be changed after the first upload to Google Play; seat D creates the project with it | Nothing, unless another ID is wanted: say so before the first upload ([R5](00-open-questions.md#r-local-first-development-and-the-11-dec-evening-decisions)) |
| **Cloudflare Stream** development account | Seat B tests uploads this week | 1,000 minutes of storage, an API token limited to Stream, one signing key; all three in the password manager |
| The facts in ["Still needed from the project lead"](00-open-questions.md#-still-needed-from-the-project-lead) | The defaults were accepted on 11 Dec, so the choices are settled; these are the names, documents and amounts that no default can supply | Rows 1–5 this week |

**Later, not this week** (project lead, 11 Dec: "later; currently everything runs locally with the help of Docker and Tailscale"):

| Later | When | Until then |
|---|---|---|
| **Firebase** project `suffa-dev` (Phone sign-in, web app, Android app; Blaze plan with a budget alert before any real SMS) | Before the first test with real SMS on real phones, about week 3 (≈ 26 Dec) | Phone sign-in is built against the **Firebase Auth emulator**, which runs on the developer's machine with no Google project and no billing |
| Cloud production accounts (Vercel, Railway, Neon, AWS S3, production Cloudflare, `suffa-prod` Firebase) | Around 1 Jan, before admissions open | Everything runs on developers' machines and the dev server |

## 4. Day one by seat (tonight to Saturday 9:30 AM)

### Seat A · Platform: the scaffold

**First two hours: the bare workspace.** A pull request with only the skeleton, merged fast so seats B and C can branch from it:

- `package.json` with `packageManager`, `pnpm-workspace.yaml`, `turbo.json`, `.nvmrc`
- `packages/config`: base `tsconfig` (`strict: true`, `allowJs: false`), Biome config
- Empty but building `apps/web` (Next.js App Router, **TypeScript**), `apps/api` (Fastify, one `/healthz` route), `apps/worker`, and `packages/db`, `contracts`, `ui`, `i18n`, `hijri`
- Root scripts: `dev`, `build`, `lint`, `typecheck`, `test`

```bash
corepack enable
pnpm create next-app@latest apps/web --typescript --app --tailwind --use-pnpm
```

Tool options change between versions: run each generator with `--help` first, and pin exact versions in `package.json`. An AI coding agent can do most of this from `CLAUDE.md`; read every file it writes.

**Then, through the week: the real scaffold.** It is done when all of these are true:

- [ ] On a clean machine with only a `.env`, `pnpm install && pnpm db:migrate && pnpm db:seed && pnpm dev` starts web on `:3000` and API on `:4000`
- [ ] No `.js` or `.jsx` source files; CI fails if one appears
- [ ] API: `env.ts` (Zod-validated settings), problem+json errors, Drizzle client, `/healthz`, `/readyz` (checks the database), OpenAPI at `/docs`, request context with user and locale
- [ ] `core/permissions.ts` with `can()`, `core/events.ts` with the outbox, `core/flags.ts` (even if simple)
- [ ] Worker starts pg-boss and runs one example job
- [ ] `packages/db`: Drizzle config, first migration, `db:generate`, `db:migrate`, `db:seed`, `db:reset`
- [ ] Storage adapter works against MinIO on the dev server with `S3_ENDPOINT` (upload and read one test file)
- [ ] Web shows one page that calls the API through the typed client
- [ ] `.env.example` lists every variable with placeholder values ([18 §5](18-environment-setup.md#5-environment-variables))
- [ ] CI on every pull request: install, Biome, type-check, tests with a PostgreSQL service, build, TypeScript-only check, boundaries check
- [ ] `.github/CODEOWNERS` seat lines switched on with the four usernames (the file and the `main` protection already exist: [27](27-github-repository-rules.md)); keep the CI job names `checks` and `pr-title` when extending `ci.yml`
- [ ] The commands in `CLAUDE.md` and [18](18-environment-setup.md) are true

### Seat B · Learning: tables and the curriculum

1. Read [06-database](06-database.md) and [`docs/academics/`](academics/README.md).
2. On a branch from the bare workspace, write the Drizzle schema for `curriculum`: `programs`, `program_years`, `kitabs`, `subjects`, `modules`. Generate the first migration with the `db-migration` skill and run it on **your** database.
3. Write the seed that reads `docs/academics/data/year1-*.csv`. **Load the titles from the files; never retype or correct Arabic or Malayalam text by hand.** The CSVs still need the academic team's check, so ask them this week.
4. Two-hour **Cloudflare Stream spike** in a throwaway script (not merged): upload a short test clip with signed URLs required, sign a token with the signing key, play the HLS address in a browser. Write what you learned into a draft `modules/media/README.md`.
5. Agree the contract for `GET /v1/programs` with seat C (course pages) and seat D (My Courses).

### Seat C · Admissions and money: the web shell

1. On a branch from the bare workspace: locale routing with next-intl (`ml` default, `en`), fonts and design tokens from [11-ui-ux](11-ui-ux.md), the base layout (header, footer, bottom navigation on phones).
2. `packages/ui`: Button, Input, Card, Dialog from shadcn/ui, using the tokens. Every component works right-to-left.
3. Skeleton pages: home, course list, course detail, sign-in. Text comes from i18n keys. Course descriptions and anything about the kitabs are `TODO(academic)` placeholders until the academic team supplies them.
4. Open the **Razorpay test mode** dashboard, put the test keys in the password manager, and read the payment flow in [07-finance](07-finance.md).
5. Skeleton pages for the policies Razorpay requires (privacy, terms, refunds, contact). The wording comes from the committee.

### Seat D · Android: the app skeleton

Seat D does not wait for the scaffold.

1. Install Flutter with FVM, Android Studio and an emulator. Confirm the **application ID** with the project lead before creating the project.
2. Create `apps/mobile` (`fvm flutter create`, Android only for now), add Riverpod, go_router, dio, `firebase_core`, `firebase_auth`.
3. No Firebase project yet: run the **Firebase Auth emulator** locally (`firebase emulators:start --only auth --project demo-suffa`) and point the app at it (`useAuthEmulator`). The real `suffa-dev` project, `google-services.json` and SHA-256 fingerprints come later.
4. Theme from the design tokens, Malayalam and English ARB files, three empty tabs (Learn, Schedule, Profile).
5. Phone sign-in screen that completes the Firebase flow against the emulator (the code appears in the emulator's log) and holds the ID token, ready for seat A's exchange endpoint.
6. `flutter analyze` and one widget test pass; add the Flutter job to CI with seat A.

## 5. The rest of week one (by Thursday 17 Dec)

| Seat | Deliverable | Done when |
|---|---|---|
| **A** | Real scaffold merged, CI green | Section 4 checklist is ticked; all four developers run `pnpm dev` successfully |
| **A** | `auth` contracts drafted | Seat D has reviewed `POST /v1/auth/firebase/exchange` and `GET /v1/me` |
| **B** | Curriculum tables and seed merged | `pnpm db:seed` loads three subjects with 30 modules each; a test proves the counts |
| **B** | `GET /v1/programs` contract merged with example data | Seats C and D are building against it |
| **C** | Web shell merged | Home and course list render in ml and en at 360 px and on desktop; language switch works |
| **C** | Razorpay test keys available, policy page skeletons merged | A test order can be created from a script |
| **D** | App skeleton merged | The app starts on an emulator and a real phone, signs in against the local Firebase Auth emulator, shows three tabs in ml and en |
| **D** | Dart client generation agreed | A script turns the API's `openapi.json` into the Dart client |
| **Lead** | Approvals started, seats named, 🔴 questions answered | Section 3 table has a date beside every row |

## 6. First Thursday sync (17 Dec, after Asr, 30 minutes)

1. Each seat shows what merged (5 minutes each, on a real screen).
2. Tick the week-one table above. Anything not done gets a new date or is cut.
3. Agree week two's contracts: sign-in (A → C, D), programs and batches (B → C, D).
4. Check the slow approvals: Razorpay, Meta, Play Console.
5. Confirm the seat backups and the review partners.

## 7. What not to do in week one

- **No production accounts or keys.** Production is set up around 1 Jan.
- **No live-class work.** It is phase 2.
- **No Redis, no microservices, no extra tools** "for later" ([ADR 0013](decisions/0013-no-redis-at-launch.md)).
- **No custom design system** beyond tokens and a handful of components.
- **No real student data**, and no real class recordings in the development Cloudflare account unless the media team agrees.
- **No waiting for answers.** The defaults in [00](00-open-questions.md) were accepted on 11 Dec; build on them. Where a real fact is still missing (a name, a fee, a document), leave a marked `TODO(lead)` and carry on.
- **No typed or generated religious content** in seed data, tests or placeholder text.

## 8. If something blocks you today

| Blocker | What to do meanwhile |
|---|---|
| The dev server is off or unreachable | Run the same compose file on your own laptop ([18 §2](18-environment-setup.md#2-ways-to-develop), option B) and use `localhost` |
| The bare workspace is not merged yet | B drafts the schema on paper from [06](06-database.md); C collects fonts, tokens and screen sketches; D is not affected |
| There is no Firebase project yet | Expected. Use the local Firebase Auth emulator; nothing in week one needs Google's servers |
| Cloudflare Stream storage not bought | B does the curriculum work first and the spike later in the week |
| A lab machine cannot install Tailscale or Node | Use a personal laptop today; ask the lab administrator this week |
| You do not know which seat you are | Stop and settle section 2 first; it takes ten minutes and saves days |
