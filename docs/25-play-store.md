# 25 · Google Play: developer account and first release

> **Status:** Draft v0.1 · 16 Dec 2026 (7 Rajab 1448) · Google's rules checked on the web on 16 Dec 2026 (sources at the end).
> **Owner:** Seat D (Android) with the project lead. **Related:** [14 Mobile app](14-mobile-app.md), [ADR 0009](decisions/0009-android-app-at-launch.md), [08 Timeline](08-timeline-and-roadmap.md), [19 Security, privacy and legal](19-security-privacy-legal.md).

This is the step-by-step guide to (1) opening the Google Play developer account for SUFFA Online Dars and (2) publishing the first version of the Android study app before **1 Ramadan 1448 (≈ 8 Feb 2027)**.

Steps marked 👤 can only be done by the project lead or a trustee (identity, money, signatures). Steps marked 🛠 are done by seat D. Facts still missing are marked `TODO(lead)`.

---

## 1. The short version: what must start now

Launch is about **53 days** away. Google's rules turn that into a fixed chain:

```mermaid
flowchart LR
  A[Open account<br/>+ verify identity<br/>by 20 Dec] --> B[First build in<br/>internal testing<br/>by 5 Jan]
  B --> C[Closed test with<br/>≥ 12 testers starts<br/>by 8 Jan]
  C --> D[14 days pass<br/>≈ 22 Jan<br/>apply for production]
  D --> E[Google review<br/>≤ 7 days<br/>≈ 29 Jan]
  E --> F[Production release<br/>reviewed, held<br/>until launch]
  F --> G[Live on<br/>8 Feb 2027]
```

1. 👤 **This week:** decide the account type (§2), open the account, pay US$25, verify identity and an Android phone.
2. 👤 **This month:** find **20–25 testers** who will keep the app installed and actually use it for two weeks in January (§6).
3. 🛠 **By 5 Jan 2027:** a signed build that runs (sign-in and "My Courses" is enough) in internal testing.
4. **By 8 Jan 2027 at the latest:** closed test open with at least 12 testers opted in. Every day later than 8 Jan pushes the public release towards or past launch day.

> ⚠️ The old plan in [08](08-timeline-and-roadmap.md) started closed testing on 20 Jan. With a personal account that is **too late**: 20 Jan + 14 days + up to 7 days of review = 10 Feb. This document moves it to 8 Jan; a thin early build is fine, because later builds can be added to the same test without restarting the 14 days.

---

## 2. Choose the account type

| | **Personal account** | **Organisation account** |
|---|---|---|
| In whose name | One person (a trustee or the project lead) | ADSA, as a registered body |
| Needs | Government ID of that person, a credit/debit card (not prepaid), an Android phone (Android 10+) | **D-U-N-S number** for ADSA, an official organisation document, an ID of the contact person, a website verified through Google Search Console |
| Before the first public release | **Closed test: ≥ 12 testers opted in for 14 days in a row**, then "Apply for production" (review usually ≤ 7 days) | No such test |
| Time to get ready | Days | D-U-N-S is free but takes **up to 30 working days** in India (a paid express service exists); then organisation verification |
| Name shown on Google Play | The developer name chosen, backed by a person's verified identity | ADSA's verified name |
| Handover over the years | Tied to one person ([20](20-handover-and-maintenance.md) handover is harder) | Belongs to the association |

**Recommended (🟡 default, decided by the project lead on a card in the project thread):** open a **personal account now** so that launch is safe, apply for ADSA's **D-U-N-S number in parallel**, and after launch **transfer the app** to an ADSA organisation account. Google's app transfer keeps all users, ratings, reviews and statistics; the second account costs another US$25. Closed-test groups do not transfer (they are not needed after launch anyway).

Education apps are **not** in the list of apps that must use an organisation account (that list is finance, health, VPN and government apps).

`TODO(lead):` which trustee's name the personal account will be in, and whether ADSA is a registered trust or society with a registration certificate and PAN (needed for D-U-N-S; same documents as Razorpay, [00 "Still needed" row 3](00-open-questions.md#-still-needed-from-the-project-lead)).

---

## 3. Before you sign up (👤, 30 minutes)

1. **A dedicated Google account for ADSA**, not anyone's private Gmail. Use the project's shared address that is already stored in the password manager (or create one such as a `play@` address on the ADSA domain). It becomes the Play Console **owner**.
   - Turn on **2-Step Verification** with two phones of two different trustees as backup, and store the recovery codes in the password manager ([00 "Still needed" row 5](00-open-questions.md#-still-needed-from-the-project-lead)).
   - Developers never sign in as the owner. They are invited later as users with limited permissions (§4 step 7).
2. The trustee whose name the account will be in has ready:
   - an official photo ID (Aadhaar, PAN card, passport or driving licence) whose name matches exactly what will be typed in the payments profile;
   - a Visa or Mastercard credit or debit card enabled for international payments in **the same name** (Google does not accept prepaid cards); US$25 is about ₹2,100–2,300 with international charges;
   - their own Android phone, Android 10 or newer, not rooted.
3. A **contact phone and email** that ADSA will keep for years; Google verifies both with one-time codes.

---

## 4. Open the account (👤 + 🛠, about an hour, then a wait)

1. Sign in to the dedicated Google account and open **play.google.com/console/signup**.
2. Choose **"Yourself"** (personal) or **"An organisation or business"** (organisation; only once the D-U-N-S number exists).
3. Fill in:
   - **Developer name** (shown on Google Play): `SUFFA Online Dars`. 🟡 If a personal account rejects an organisation-like name, use `SUFFA Online Dars – ADSA` or the trustee's name and record it here.
   - **Legal name and address**: from the Google payments profile, exactly as on the ID.
   - **Contact email, contact phone, developer email** (the developer email is public on the store listing). Verify each with the code Google sends.
   - Answer the questions about previous Android experience and how many apps you plan to publish honestly; they do not block anything.
4. Accept the **Developer Distribution Agreement** and pay the **US$25** one-time fee.
5. **Identity verification:** upload the ID when asked. It usually takes a few days; Google may ask for more documents, so check the Play Console inbox and the owner's email daily.
6. **Device verification (personal accounts):** on the Play Console home page start "Verify that you have access to an Android device", scan the QR code with the trustee's phone, install the **Play Console** app, sign in as the owner and tap **Verify**. It takes about a minute.
7. **Invite the team** (Settings → Users and permissions):

   | Who | Permissions |
   |---|---|
   | Project lead (second trustee) | Admin |
   | Seat D (Android developer) and a backup | Release to testing tracks, manage store listing, view app information; **not** production release, **not** financial data |
   | Marketing team | Manage store listing only |

8. 🛠 Write the date, the developer name used and who holds the owner login into [`docs/20-handover-and-maintenance.md`](20-handover-and-maintenance.md)'s account list (no passwords, ever, in the repo).

**If you are going the organisation route as well (recommended in parallel):**

- 👤 Apply for a free D-U-N-S number at Dun & Bradstreet India (dnb.co.in) with ADSA's legal name and address **exactly** as on its registration certificate. Expect up to 30 working days.
- 👤 Add `alathurpadidars.in` to **Google Search Console** with the same Google account (DNS TXT record on Cloudflare), so that Play's website verification is approved automatically.

---

## 5. Create the app in Play Console (🛠, once the account is verified)

**Create app** → name `SUFFA Online Dars`, default language **English (en-IN)**, **App** (not game), **Free**, accept the declarations.

The package name (application ID) is **`in.alathurpadidars.suffa`** ([R5](00-open-questions.md#r-local-first-development-and-the-11-dec-evening-decisions)). Google registers it to our account at the first upload, and from then on it **can never change**.

Then complete **Dashboard → Set up your app** (all of it is required before any testing track beyond internal can be reviewed):

| Task | What we answer | Who / where |
|---|---|---|
| **Privacy policy** | URL of the privacy page on the website, e.g. `https://alathurpadidars.in/privacy` (`TODO(lead):` final domain, [Q9](00-open-questions.md)). Must be public, not a PDF, mention SUFFA and the app, and match the data safety answers | Seat C builds the page; text reviewed by the advocate ([19](19-security-privacy-legal.md), [L3](00-open-questions.md#l-legal-privacy-compliance)) |
| **App access** | "All or some functionality is restricted" → give Google's reviewers a **demo login** (§8) | Seat D |
| **Ads** | **No ads** | — |
| **Content rating** | IARC questionnaire, category **Education / Reference**. No violence, no user-to-user chat at launch (doubts are private to teachers), no gambling. Expect an "Everyone / 3+" rating | Seat D |
| **Target audience** | 🟡 **13–15, 16–17 and 18+**. Do **not** tick ages under 13, or the app falls under the stricter Families policy. `TODO(lead):` confirm that no student is under 13 | Lead |
| **News app** | No | — |
| **Data safety** | See §7 | Seat D + seat A |
| **Government app / financial features / health** | No / none / none | — |
| **App category** | **Education**; tags e.g. "Education", "Religion" as offered | Marketing |
| **Store listing contact** | Support email, website, phone (optional) | Lead |
| **Account deletion** | Required because students create accounts: a delete option **inside the app** (profile) and a **web page** where anyone can ask for deletion without the app, e.g. `/account/delete` | Seat A (API, USER-05), seat C (web page), seat D (app) |

---

## 6. Testing tracks and the 14-day closed test

| Track | Who | Review by Google | Use |
|---|---|---|---|
| **Internal testing** | Up to 100 named Google accounts (the four developers, the lead) | No, available in minutes | Every build first lands here |
| **Closed testing** ("Alpha") | Testers in a **Google Group** we own, e.g. `suffa-app-testers@googlegroups.com` | Yes, first review can take a few days | The 14-day test for a personal account |
| **Open testing** | Anyone with the link | Yes | Not used at launch |
| **Production** | Everyone in the chosen countries | Yes | 8 Feb |

**Running the closed test so that it counts:**

1. 👤 Recruit **20–25 testers**, not 12: teachers, committee members, Alathurpadi students with Android phones, family of the team. Some will uninstall or opt out, and a tester who opts out and back in restarts **their** 14 days.
2. 🛠 Create the Google Group, add the testers' Gmail addresses, attach the group to the closed track, and share the **opt-in link**. Each tester must open the link, press "Become a tester", then install from the Play Store.
3. Keep **at least 12 opted in continuously for 14 days**. Google also looks at **engagement**: ask testers to open the app every few days, play a lesson, and send feedback (a short WhatsApp group or a Google Form is fine for the test team; this is staff use, not student use).
4. 🛠 Push new builds to the same closed track whenever ready (weekly). New builds do **not** restart the 14 days.
5. On day 15 (≈ 22 Jan): **Dashboard → Apply for production**. Answer three sets of questions: about the closed test (how testers were recruited, what feedback came in, what changed), about the app (audience, value), and about production readiness. Keep notes during the test so these answers are easy (§10 template).
6. Google's answer usually comes within **7 days**. If it says "not enough testers or engagement", the test continues; that is why it must start by 8 Jan.

---

## 7. Data safety form (draft answers, 🛠 check against the real app)

Only declare what the **app** collects or shares. Draft for the launch study app:

| Data type | Collected | Shared | Why | Optional? |
|---|---|---|---|---|
| Name | Yes | No | Account management | Required |
| Phone number | Yes | No (Google Firebase is our *service provider*, which Play does not count as "sharing") | Account management, sign-in | Required |
| Email address | Yes | No | Account management, sign-in | Optional |
| Purchase history (receipts view) | Yes, read from our API | No | App functionality | — |
| App interactions (lesson progress) | Yes | No | App functionality, analytics of our own | Required |
| Other user-generated content (doubt questions) | Yes | No | App functionality | Optional |
| Crash logs and diagnostics | Yes (Sentry) | No | App diagnostics | — |
| Device or other IDs (push token, Firebase App Check) | Yes | No | App functionality, fraud prevention | — |
| Location, contacts, photos, files, health, financial info | **No** | No | — | — |

- **Encrypted in transit:** Yes (HTTPS only).
- **Users can request deletion:** Yes (in app + web page, §5).
- If the women's track ever collects gender, add "Other info → gender" (private, never shown to others) ([CLAUDE.md rule 6](../CLAUDE.md)).
- The answers must match the privacy policy. Re-check every release that adds an SDK.

---

## 8. Sign-in for Google's reviewers

Our app signs in with phone OTP, WhatsApp OTP, email OTP or Google ([ADR 0008](decisions/0008-sign-in-methods.md)). Google's reviewers cannot receive our SMS, so:

1. 🛠 In the **production** Firebase project add a **fictional test phone number** with a fixed code (Firebase Authentication → Sign-in method → Phone → *Phone numbers for testing*). It never sends a real SMS.
2. 🛠 In the API, link that number to a demo student enrolled in a demo course with a few sample lessons (no real student data).
3. Put the number and code in Play Console → **App access**, with one line: "Choose 'Mobile number', enter the number, enter the code."
4. Store the number and code in the password manager, not in the repo. Remove nothing from it while the app is under review.

---

## 9. Store listing (marketing team + seat D)

All text in **English (default) and Malayalam (`ml-IN`)**. The text describes the platform; it never states fiqh or other academic content ([CLAUDE.md rule 1](../CLAUDE.md)). The academic team checks any mention of kitabs and asatid before it goes live.

| Item | Limit / size | Notes |
|---|---|---|
| App name | ≤ 30 characters | `SUFFA Online Dars` |
| Short description | ≤ 80 characters | `TODO(marketing):` e.g. "Learn classical dars kitabs online from recognised asatid." |
| Full description | ≤ 4,000 characters | What the app does at launch (recorded classes, audio mode, notes, schedule with Hijri dates, doubts). No "best/No. 1" claims, no prices, no links to buy (§11) |
| App icon | 512 × 512 PNG, 32-bit, ≤ 1 MB | From the logo (`TODO(lead):` logo, [G6](00-open-questions.md)) |
| Feature graphic | 1024 × 500 PNG/JPEG | Required |
| Phone screenshots | 2–8, PNG/JPEG, 16:9 or 9:16, at least 1080 px on the short side recommended | 4–6 real screens: sign-in, My Courses, lesson player, notes, schedule. In Malayalam and English sets |
| Tablet screenshots | Optional | Skip at launch |
| Video | Optional YouTube link | Skip at launch |

---

## 10. Building and signing the app (🛠 seat D)

1. **Requirements on 16 Dec 2026:** new apps must **target Android 16 (API 36)** or higher, be uploaded as an **Android App Bundle (`.aab`)**, and support **16 KB memory pages** (current stable Flutter does; check the bundle in Play Console → App bundle explorer). `minSdk` 24 or higher, as Flutter allows; test on an Android 10 low-end phone ([14 §5](14-mobile-app.md)).
2. **Play App Signing (mandatory):** Google keeps the real *app signing key*. We keep only an **upload key**:

   ```bash
   keytool -genkeypair -v -keystore suffa-upload.jks -alias suffa-upload \
     -keyalg RSA -keysize 2048 -validity 10000
   ```

   - The `.jks` file and its passwords go into the **password manager** (two trustees can reach it) and into GitHub Actions secrets (`ANDROID_UPLOAD_KEYSTORE_BASE64`, `ANDROID_UPLOAD_KEYSTORE_PASSWORD`, `ANDROID_UPLOAD_KEY_ALIAS`, `ANDROID_UPLOAD_KEY_PASSWORD`). **Never commit it.** `key.properties` and `*.jks` are in `.gitignore`.
   - If the upload key is lost, Google can reset it; the app signing key cannot be lost because Google holds it.
3. **Firebase fingerprints:** add the **SHA-256** (and SHA-1) of the debug key, the upload key and the **app signing key** (Play Console → Test and release → App integrity) to the Firebase Android app, or phone sign-in and App Check (Play Integrity) fail in Play-installed builds.
4. **Versions:** `version: YYYY.MM.N+build` in `pubspec.yaml`; the `+build` number (Android `versionCode`) must go up on every upload, including test builds.
5. **Build in CI:** `fvm flutter build appbundle --release --flavor prod`, then upload to internal testing (manually at first; automate with the Play Developer API later).
6. **Release notes** in English and Malayalam for every build ("What's new").

**Closed-test notes template** (keep in the PR or a shared doc, used for "Apply for production"):

```
Date | Build | Testers opted in | What testers reported | What we changed
```

---

## 11. Play policies that matter for SUFFA

- **Payments (study-only app):** courses are digital content. The launch app **does not sell anything**: no prices, no "Buy" or "Enrol and pay" buttons, and no links or wording that send students to the web checkout. Students who have paid on the website simply sign in and study. Free enrolment inside the app is fine. Selling inside the app later means Google Play Billing (or Google's user-choice billing programme in India) and a new decision ([07](07-finance.md)).
- **Account deletion:** in-app and web (§5).
- **Notifications:** ask for the Android 13+ notification permission only when the student turns on class reminders.
- **Background audio:** declare the foreground-service type `mediaPlayback` for audio mode, and explain it in the Play Console foreground-service declaration (a short screen recording may be asked for).
- **No sensitive permissions** at launch (no SMS read permission: Firebase reads the code through the SMS Retriever API, which needs none; no contacts, no location, no all-files access).
- **Religious content** is allowed; the store listing and app must not attack other groups.

---

## 12. Dates (personal-account path)

| By (2026–27) | Hijri ≈ | What | Who |
|---|---|---|---|
| 18 Dec | 9 Rajab | Account type decided; dedicated Google account ready | 👤 |
| 20 Dec | 11 Rajab | Account opened, fee paid, ID + device verification sent; D-U-N-S applied for | 👤 |
| 24 Dec | 15 Rajab | Team invited; app created; testers' Gmail list ≥ 20 | 👤 🛠 |
| 31 Dec | 22 Rajab | Privacy policy and account-deletion web pages live (dev or production URL that stays); content rating, target audience, data safety done | 🛠 seat C/D |
| 5 Jan | 27 Rajab | First signed AAB in internal testing; Firebase SHA fingerprints added; demo login works | 🛠 seat D |
| **8 Jan** | **30 Rajab** | **Closed test open, ≥ 12 (aim 20+) testers opted in** | 👤 🛠 |
| 8–21 Jan | | Weekly builds to the closed track; testers use the app; notes kept | 🛠 |
| **22 Jan** | **14 Sha'ban** | **Apply for production** | 🛠 + 👤 |
| ≈ 29 Jan | 21 Sha'ban | Google's answer; production access granted | — |
| 1 Feb | 24 Sha'ban | Release-candidate build sent for **production review** with **Managed publishing** on, so it does not go live by itself | 🛠 |
| 4 Feb | 27 Sha'ban | Review passed; code freeze | — |
| **8 Feb** | **1 Ramadan** | Press **Publish** in Managed publishing; app live in India and worldwide | 👤 |
| After launch | Shawwal | D-U-N-S ready → open ADSA organisation account → transfer the app → close the personal account and ask Google to refund its fee | 👤 |

**If the closed test cannot start by 8 Jan:** the web app (PWA) carries launch and the Android app follows within two weeks. Students are told "App coming soon" on the website ([08 §3](08-timeline-and-roadmap.md#3-plan-b)).

---

## 13. Sources (checked 16 Dec 2026)

- [App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465) (12 testers, 14 days, apply for production, review ≤ 7 days)
- [Required information to create a Play Console developer account](https://support.google.com/googleplay/android-developer/answer/13628312) (personal vs organisation fields, D-U-N-S)
- [Get started with Play Console](https://support.google.com/googleplay/android-developer/answer/6112435) (US$25 fee, card types, steps)
- [Verify your developer identity information](https://support.google.com/googleplay/android-developer/answer/10841920) and [Verify your website](https://support.google.com/googleplay/android-developer/answer/13205715)
- [Device verification with the Play Console app](https://support.google.com/googleplay/android-developer/answer/14316361)
- [Choose a developer account type](https://support.google.com/googleplay/android-developer/answer/10788890) (who must be an organisation)
- [Transfer apps to a different developer account](https://support.google.com/googleplay/android-developer/answer/6230247)
- [Target API level requirements](https://developer.android.com/google/play/requirements/target-sdk) (API 36 from 31 Aug 2026)
- [Support 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)
- [Account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Android developer verification in Play Console](https://developer.android.com/developer-verification/guides/google-play-console) (package names registered automatically when an app is created)
- [D-U-N-S number timeline, Dun & Bradstreet India](https://www.dnb.co.in/blog/duns-number-timeline) (free, up to 30 business days; paid express exists)

Rules change often. Re-check these pages before each step and update this document in the same PR.
