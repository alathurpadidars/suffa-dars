# 25 · Google Play: developer account and first release

> **Status:** Draft v0.1 · 16 Dec 2026 (7 Rajab 1448) · Google's rules checked on the web on 16 Dec 2026 (sources at the end).
> **Owner:** Seat D (Android) with the project lead. **Related:** [14 Mobile app](14-mobile-app.md), [ADR 0009](decisions/0009-android-app-at-launch.md), [08 Timeline](08-timeline-and-roadmap.md), [19 Security, privacy and legal](19-security-privacy-legal.md).

This is the step-by-step guide to (1) opening the Google Play developer account for SUFFA Online Dars and (2) publishing the first version of the Android study app before **1 Ramadan 1448 (≈ 8 Feb 2027)**.

Steps marked 👤 can only be done by the project lead or a trustee (identity, money, signatures). Steps marked 🛠 are done by seat D. Facts still missing are marked `TODO(lead)`.

---

## 1. The short version: what must start now

✅ **Decided 16 Dec 2026 by the project lead:** an **organisation account in ADSA's name**, from the start (no personal account in between).

Launch is about **53 days** away. The organisation route has no 12-tester rule, but it waits on a **D-U-N-S number** from Dun & Bradstreet. Requested through **Apple's free D-U-N-S tool**, D&B issues it in **up to 5 business days** (about 24 Dec if requested on 17 Dec); through D&B India's own free form it can take up to 30 working days. The D-U-N-S request is the **critical path** for the Android app:

```mermaid
flowchart LR
  A[ADSA documents ready<br/>D-U-N-S applied<br/>by 18 Dec] --> B[D-U-N-S number<br/>arrives<br/>≈ 5 business days]
  B --> C[Open org account<br/>+ verification<br/>a few days]
  C --> D[Internal + closed<br/>testing<br/>at least a few days]
  D --> E[Production review<br/>up to ≈ 7 days<br/>managed publishing]
  E --> F[Live on<br/>8 Feb 2027]
```

1. 👤 **Tomorrow (17–18 Dec):** collect ADSA's registration documents and **request the D-U-N-S number through Apple's free tool** (§4a). Every day of delay here is a day off the end.
2. 👤 **The same days:** create the dedicated ADSA Google account (§3) and add `alathurpadidars.in` to Google Search Console (§4a step 4), so website verification is instant later.
3. 🛠 **Meanwhile, nothing waits:** seat D builds and tests the app on emulators and phones with debug builds; seat C builds the privacy and account-deletion pages; marketing prepares the store listing (§5–§10).
4. 👤 **Checkpoint 2 Jan 2027:** if the D-U-N-S number has not arrived, chase D&B and consider D&B India's paid **express service** (about 24 hours; ask them for the price); the last resort is launching on the **web app first** with Android shortly after (§12).

> Why this is tighter than it looks: after the number arrives, Google still verifies the organisation (documents + website), then reviews the first production release. Plan on **about 10 days** from D-U-N-S to "live". A number later than about 25 Jan means the app is unlikely to be live on 8 Feb.

---

## 2. The two account types (for the record)

| | **Personal account** | **Organisation account** ✅ chosen |
|---|---|---|
| In whose name | One person | ADSA, as a registered body |
| Needs | Government ID of that person, a card, an Android phone (Android 10+) | **D-U-N-S number** for ADSA, an **official organisation document**, an ID of the contact person, a website verified through Google Search Console, a card |
| Before the first public release | Closed test: ≥ 12 testers opted in for 14 days in a row, then "Apply for production" | **No such test** |
| Time to get ready | Days | D-U-N-S: up to 5 business days via Apple's free tool (up to 30 working days via D&B India's form), then organisation verification |
| Name shown on Google Play | The developer name, backed by a person's identity | ADSA's verified name |
| Handover over the years | Tied to one person | Belongs to the association ([20](20-handover-and-maintenance.md)) |

Education apps are **not** in the list of apps that must use an organisation account (finance, health, VPN and government apps), so this was a free choice. A personal account is not a practical fallback once January starts, because its 14-day test would end after launch (§12). Apps can be transferred between accounts later, keeping users and reviews.

---

## 3. Before you sign up (👤, 30 minutes)

1. **A dedicated Google account for ADSA**, not anyone's private Gmail. Use the project's shared address that is already stored in the password manager (or create one such as a `play@` address on the ADSA domain). It becomes the Play Console **owner**, and it should also be the **owner of `alathurpadidars.in` in Search Console**, so that Play approves the website automatically.
   - Turn on **2-Step Verification** with two phones of two different trustees as backup, and store the recovery codes in the password manager ([00 "Still needed" row 5](00-open-questions.md#-still-needed-from-the-project-lead)).
   - Developers never sign in as the owner. They are invited later as users with limited permissions (§4b step 6).
2. **ADSA's documents**, the same set Razorpay and Meta need ([00 "Still needed" row 3](00-open-questions.md#-still-needed-from-the-project-lead)):
   - the **registration certificate** of the body (trust deed / society registration), showing the exact legal name and address;
   - ADSA's **PAN**; a recent document showing the address (utility bill or bank statement in ADSA's name) is useful if D&B or Google asks;
   - the **contact person's photo ID** (a trustee or office bearer), Aadhaar, PAN card, passport or driving licence.
3. A **Visa or Mastercard credit or debit card enabled for international payments** for the US$25 fee (Google does not accept prepaid cards). US$25 is about ₹2,100–2,300 with charges.
4. A **phone number and email that ADSA will keep for years**; Google verifies the contact email, contact phone, developer email and developer phone with one-time codes.

`TODO(lead):` is ADSA (or the body that will publish the app) a registered trust or society with a certificate and PAN? If the publisher is a different registered body, its name is what users will see on Google Play. Without a registered body there is no D-U-N-S and no organisation account.

---

## 4. Open the account

### 4a. D-U-N-S number and website (👤, start 17–18 Dec)

1. Open **Apple's free D-U-N-S lookup**: <https://developer.apple.com/enroll/duns-lookup/> (sign in with any free Apple Account if asked). Search ADSA by legal name and address; if it already has a number, note it.
2. If not, submit the request **from the same tool**. Apple passes it to Dun & Bradstreet; Apple says to **allow up to 5 business days**, free (D&B India also says Apple-developer requests are assigned free within 5 business days). The number is the same worldwide D&B number that Google Play accepts, and it is also what the iOS app will need later ([H1](00-open-questions.md#h-mobile-app-flutter)). If it takes more than two weeks, contact D&B at <https://support.dnb.com/?CUST=APPLEDEV>.
   - Alternative: D&B India's own free form (<https://www.dnb.co.in/duns>), which can take up to 30 business days. Use Apple's tool first.
   - Type the legal name and address **exactly** as on the registration certificate; Google compares them later, and any difference (spelling, "Association" vs "Assn.", PIN code) causes a rejection.
3. Answer D&B's calls and emails quickly; most delays come from unanswered verification calls. Write the request number into the project's account list.
4. With the dedicated Google account, add `alathurpadidars.in` to **Google Search Console** (Domain property, verified with a DNS TXT record in Cloudflare). `TODO(lead):` who can add the TXT record in Cloudflare (same open point as email, [24](24-email.md)).
5. 👤 **2 Jan checkpoint:** no number yet → chase D&B, ask D&B India for the express price, and decide (§12).

### 4b. Sign up (👤 + 🛠, about an hour once the number exists)

1. Sign in to the dedicated Google account and open **play.google.com/console/signup**. Choose **"An organisation or business"**.
2. Create or pick the Google **payments profile** of type *Organisation* with the D-U-N-S number; the organisation name and address come from D&B's record.
3. Fill in:
   - **Developer name** (shown on Google Play): `SUFFA Online Dars` (or `ADSA – SUFFA Online Dars`; it should be clearly linked to the verified organisation).
   - **Organisation phone and website** (`https://alathurpadidars.in`), **contact name, email and phone**, **developer email and phone** (the developer email is public on the store listing). Verify each with the code Google sends.
4. Accept the **Developer Distribution Agreement** and pay **US$25** once.
5. **Verification:** upload the official organisation document and the contact person's ID when asked; request **website verification** from Account details (approved automatically if the same Google account owns the site in Search Console). Check the Play Console inbox and the owner's email daily; Google may ask for more.
6. **Invite the team** (Settings → Users and permissions):

   | Who | Permissions |
   |---|---|
   | Project lead (second trustee) | Admin |
   | Seat D (Android developer) and a backup | Release to testing tracks, manage store listing, view app information; **not** production release, **not** financial data |
   | Marketing team | Manage store listing only |

7. 🛠 Write the date, the developer name, the D-U-N-S number and who holds the owner login into [`docs/20-handover-and-maintenance.md`](20-handover-and-maintenance.md)'s account list (no passwords, ever, in the repo).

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

## 6. Testing tracks

| Track | Who | Review by Google | Use |
|---|---|---|---|
| **Internal testing** | Up to 100 named Google accounts (the four developers, the lead) | No, available in minutes | Every build first lands here |
| **Closed testing** ("Alpha") | Testers in a **Google Group** we own, e.g. `suffa-app-testers@googlegroups.com` | Yes, first review can take a few days | A short test with teachers and students before launch |
| **Open testing** | Anyone with the link | Yes | Not used at launch |
| **Production** | Everyone in the chosen countries | Yes | 8 Feb |

An organisation account does **not** need the 14-day, 12-tester test. We still run a **short closed test** before launch, because low-end phones, Malayalam text and older users find problems that developers do not:

1. 👤 Recruit **15–20 testers**: teachers, committee members, Alathurpadi students with Android phones, family of the team.
2. 🛠 Create a Google Group, add the testers' Gmail addresses, attach the group to the closed track, and share the **opt-in link**. Each tester opens the link, presses "Become a tester", then installs from the Play Store.
3. Ask testers to sign in, play a lesson in audio mode, open notes and the schedule, and report problems (a short WhatsApp group or form for the test team is fine; this is staff use, not student use). Keep the §10 notes table.
4. 🛠 Push new builds to the same track whenever ready. Until the account exists, testers use **debug APKs** shared by seat D, so testing does not wait for D-U-N-S.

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

## 12. Dates (organisation path)

| By (2026–27) | Hijri ≈ | What | Who |
|---|---|---|---|
| **18 Dec** | **9 Rajab** | ADSA documents gathered; **D-U-N-S requested via Apple's tool**; dedicated Google account ready; Search Console set up for `alathurpadidars.in` | 👤 |
| 24 Dec | 15 Rajab | Testers' Gmail list ≥ 15; upload key created and stored (§10) | 👤 🛠 |
| 31 Dec | 22 Rajab | Privacy policy and account-deletion web pages live at a URL that will stay; store listing text and graphics drafted | 🛠 seat C, marketing |
| 5 Jan | 27 Rajab | Debug build in testers' hands (sign-in, My Courses) | 🛠 seat D |
| ≈ 24 Dec | 15 Rajab | D-U-N-S number expected (up to 5 business days) | — |
| **2 Jan** | **24 Rajab** | **Checkpoint:** D-U-N-S arrived? If not, chase D&B, consider paid express; plan B below if it slips past ≈ 25 Jan | 👤 |
| D-U-N-S + 1 day | | Play Console sign-up, fee, documents, website verification | 👤 |
| D-U-N-S + ≈ 4 days | | Account verified; team invited; app created; app content forms done (§5, §7); first AAB in internal testing; Firebase SHA fingerprints of the Play app signing key added; demo login works | 🛠 |
| ≤ 25 Jan | ≤ 17 Sha'ban | Closed test running with testers | 🛠 👤 |
| **≤ 1 Feb** | **≤ 24 Sha'ban** | Release candidate sent for **production review** with **Managed publishing** on, so it does not go live by itself. The first review of a new account can take up to about 7 days | 🛠 |
| 4 Feb | 27 Sha'ban | Review passed; code freeze | — |
| **8 Feb** | **1 Ramadan** | Press **Publish** in Managed publishing; app live in India and worldwide | 👤 |

**Latest safe date for the D-U-N-S number: ≈ 25 Jan 2027.** Later than that, the Android app cannot reliably be live on 8 Feb.

**Plan B** if the number is late: launch on the **web app (installable PWA)** on 8 Feb and publish the Android app as soon as Google approves it, normally within one to two weeks. Students see "Android app coming soon" on the website ([08 §3](08-timeline-and-roadmap.md#3-plan-b)). A personal account is no longer a quick fallback after 8 Jan, because its 14-day test would itself finish after launch.

---

## 13. Sources (checked 16 Dec 2026)

- [App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465) (12 testers, 14 days; applies to personal accounts only)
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
- [Apple: D-U-N-S Number](https://developer.apple.com/support/d-u-n-s/) (free lookup and request tool, up to 5 business days)
- [Google: D-U-N-S for Play Console](https://support.google.com/googleplay/android-developer/answer/13634888) (name and address must match the payments profile)
- [D-U-N-S number timeline, Dun & Bradstreet India](https://www.dnb.co.in/blog/duns-number-timeline) (free, up to 30 business days; paid express exists)

Rules change often. Re-check these pages before each step and update this document in the same PR.
