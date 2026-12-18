# Admissions: test list (22 Dec) and go-live checklist (23 Dec)

**Owner:** Muhammed Navar (project lead). **Issue:** #25. **When:** the whole team tests on **Tue 22 Dec 2026**; admissions go live on the website on **Wed 23 Dec 2026** ([project plan](project-plan.md)).

Two parts:

1. **[The test list](#1-the-test-list)**: every person runs the same tests the same way, on three devices and in two languages, and writes the result in the table.
2. **[The go-live checklist](#2-the-go-live-checklist)**: what must be true before students can pay.

## 1. The test list

### 1.1 Where and how

- **Where:** the staging website. `TODO(lead)`: its address, once the hosting is chosen ([decision log](decision-log.md) D-12). Until then, run the tests on a laptop with `pnpm dev` ([run SUFFA on your laptop](run-on-your-laptop.md)).
- **Three devices for every test:**
  - **A small Android phone** (a screen of about 5 to 6 inches), in Chrome.
  - **An iPhone**, in Safari.
  - **A desktop or laptop**, in Chrome or Edge.
- **Two languages for every test:** Malayalam and English (the language switch on the website). That makes **six runs** of each test.
- **Made-up people only** (`AGENTS.md` rule 3): a made-up name, a `.test` email address or a test phone number, never your own or a student's. Women's-track tests need a made-up woman student.
- **No real money:** Razorpay is in **test mode**. Pay with Razorpay's test UPI IDs and test cards ([test card details](https://razorpay.com/docs/payments/payments/test-card-details), [test mode](https://razorpay.com/docs/payments/dashboard/test-live-modes)).
- **Emails** arrive in Mailpit (http://ramshad-pc:8025) in development. `TODO(lead)`: on staging, which inboxes may receive email (`EMAIL_ALLOWED_RECIPIENTS`, [docs/24-email.md](24-email.md)).
- **When a test fails:** write what you did, what you expected and what you saw, with a screenshot, in a new GitHub issue, and put its number in the table.

### 1.2 The tests

Each test says what to do and what you should see. "Student" is a made-up student; "finance" and "support" are made-up staff with those roles.

#### A. Sign up and sign in

| # | Do | You should see |
|---|---|---|
| A1 | Sign up with a phone number (SMS code) | The code arrives; after it, the "Your details" form |
| A2 | Sign up with Google | Signed in; the "Your details" form |
| A3 | Sign up with an email code | The code arrives by email; after it, the form. A wrong code 5 times: "too many tries". A code older than 10 minutes: "expired" |
| A4 | Close the browser, open the website again | Still signed in |
| A5 | Sign out, then press the browser's Back button | Signed out; no personal page shows |

#### B. Your details (profile) and the privacy policy

| # | Do | You should see |
|---|---|---|
| B1 | Leave the name, gender or country empty and save | A clear message on each empty field; nothing saved |
| B2 | Fill in the form and save; open the profile page | The details as saved |
| B3 | Try to change the gender after saving | A message that only the office can change it |
| B4 | Try to choose a course before agreeing to the privacy policy | You are asked to agree first |

#### C. Choose a course, subjects and a plan

| # | Do | You should see |
|---|---|---|
| C1 | As a man, open the courses | The Men's course to choose; the Women's course can't be chosen |
| C2 | As a woman, open the courses | The Women's course to choose; the Men's course can't be chosen |
| C3 | Open Tahseen al-Qira'ah and Qasas al-Nabiyyin | Free: open without choosing a plan or paying |
| C4 | Choose one subject, then both | The same price either way (decision log D-04) |
| C5 | Look at the 3, 6 and 12-month plans | The prices of decision log D-04, with the "shown against" prices |
| C6 | Choose a plan, go back and choose another, before paying | One place, with the new plan (not two) |

#### D. Pay

| # | Do | You should see |
|---|---|---|
| D1 | Pay with a test UPI ID or test card that succeeds | "Do not pay again" while it is checked, then "Paid"; My course opens; a receipt email and a welcome email arrive, once each |
| D2 | Pay, and close the page before the result shows; open My course | "Waiting for payment" at first, then "Paid" within a minute or two; no second payment asked for |
| D3 | Pay with a test UPI ID or card that fails | No money taken; "Waiting for payment"; paying again works; no email |
| D4 | Start paying in two tabs at once | The same payment in both; you can pay only once |
| D5 | After paying, try to pay again for the same course | A message that nothing is due |

#### E. Enrol by hand (staff)

| # | Do | You should see |
|---|---|---|
| E1 | As finance, enrol a student who paid by UPI to ADSA, with a reason | The place is active at once; the student gets a welcome email |
| E2 | Try without a reason | A message that the reason is needed |
| E3 | As support (no permission to enrol) | Not allowed |
| E4 | As staff without the women's-track permission, look for a woman student | She is not found |
| E5 | Open the audit log as admin | A line for E1, with who did it and the reason |

#### F. My course (the student)

| # | Do | You should see |
|---|---|---|
| F1 | Open My course after paying | The course, the subjects chosen, the plan, the first class day and the last paid day |
| F2 | Open it after an enrolment by hand | The same, marked as added by the office |

#### G. Super admin

| # | Do | You should see |
|---|---|---|
| G1 | Search users by part of a name, an email address and a phone number | The right people, newest first; the next page works |
| G2 | Open one person | Their details, the policy they agreed to and their roles |
| G3 | List enrolments; filter by "waiting for payment" and "active" | The right enrolments, each with the student's name |
| G4 | Search payments by a receipt number and by a Razorpay id | The payment, with the amount and status |
| G5 | Do G1 to G4 as staff **without** the women's-track permission | No woman student, enrolment, payment or audit line about one, anywhere |
| G6 | Do G1 to G4 as staff **with** it | Women's-track rows show; the audit log has a line for each such look |

#### H. Every screen

| # | Do | You should see |
|---|---|---|
| H1 | Go through every screen above in Malayalam | No English left, apart from the brand name SUFFA ([`packages/i18n/NEEDS_TRANSLATION.md`](../packages/i18n/NEEDS_TRANSLATION.md) has no line for these screens) |
| H2 | Go through them on the small Android phone | Nothing cut off or overlapping; buttons easy to press |

### 1.3 The results table

Copy this table into the issue for the test day, one per tester. Write ✓, or ✗ with the issue number.

| Test | Android ml | Android en | iPhone ml | iPhone en | Desktop ml | Desktop en |
|---|---|---|---|---|---|---|
| A1 | | | | | | |
| … | | | | | | |
| H2 | | | | | | |

**Go-live needs every row ✓**, or a ✗ that the project lead has accepted in writing on its issue.

## 2. The go-live checklist

Tick each line on the go-live issue, with who checked it and when. Keys and secrets live only in the host's secret store and the ADSA password manager: never in the repository, a chat or an issue (`AGENTS.md` rule 3).

### Keys switched

- [ ] **Razorpay live keys** (key id, key secret, webhook secret) in the production host's secret store. Today the API refuses live keys on purpose (`apps/api/src/env.ts`): production needs its own setting, added in a reviewed pull request with the hosting choice.
- [ ] **Razorpay webhook** points at the production API's `/v1/payments/razorpay/webhook`, with the events `payment.captured` and `order.paid`, and the same webhook secret.
- [ ] **Firebase** production project: SMS, Google and email sign-in on; only our website's domain allowed; the emulator setting (`FIREBASE_AUTH_EMULATOR_HOST`) **not** set.
- [ ] **Email:** the live sending key, the sending domain verified ([docs/24-email.md](24-email.md)); `EMAIL_ALLOWED_RECIPIENTS` empty.
- [ ] **`CORS_ORIGINS`** is the production website only.
- [ ] **No demo people or demo data** in the production database (the seed's demo users are for development).

### Backups on

- [ ] The production database is backed up every day, automatically.
- [ ] **A restore has been tried once**, into a scratch database, and it worked.
- [ ] File storage is backed up, or keeps old versions.

### Alerts on

- [ ] An uptime check on the API's `/healthz` and `/readyz` and on the website, alerting the lead and one more person.
- [ ] API errors alert the same two people.
- [ ] Razorpay emails the finance contact when a webhook fails (Razorpay dashboard setting).
- [ ] Until a daily check against Razorpay exists, finance looks at the audit log every day for `payment.amount_mismatch` and `payment.paid_without_place`.

### Policies live

- [ ] The privacy policy is on the website, and its date is the version the API asks students to agree to (`apps/api/src/modules/users/policies.ts`; `TODO(lead)`: the real date).
- [ ] Terms, refund and cancellation policy, and contact details are on the website (Razorpay checks the website before turning on live payments).
- [ ] What a receipt must show is confirmed with the CA (`TODO(lead)`).

### People ready

- [ ] Staff accounts made, each with only the roles they need; the women's-track permission only for the staff the lead names.
- [ ] The Malayalam text of every admissions screen and email is reviewed ([`NEEDS_TRANSLATION.md`](../packages/i18n/NEEDS_TRANSLATION.md)).
- [ ] Every row of the test list is ✓ (section 1.3).

### If something goes wrong on the day

- **Online payment misbehaves:** take the three Razorpay settings out of the production host. Paying then answers "not available yet", and the office **enrols students by hand** (test E1) until it is fixed.
- **Sign-in misbehaves:** students can't reach anything; tell them on the website and on ADSA's channels, and fix forward.
