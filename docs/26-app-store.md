# 26 · Apple App Store: developer account and the future iOS app

> **Status:** Draft v0.2 · 18 Dec 2026 (9 Rajab 1448) · Apple's rules checked on the web on 16 and 18 Dec 2026 (sources at the end).
> **Owner:** project lead, Muhammed Navar (account and iPhone app, decision log D-26). **Related:** [project plan, "Later: the iPhone app"](project-plan.md#later-the-iphone-app), [25 Google Play](25-play-store.md), [14 Mobile app](14-mobile-app.md), [ADR 0009](decisions/0009-android-app-at-launch.md), H1.

The iPhone app is **not** part of the 8 Feb 2027 launch. It is the **same Flutter app** as the Android app, built and released by the project lead on his MacBook **after the Android app is sent for Google Play review** (decision log D-26, [project plan](project-plan.md#later-the-iphone-app)). iPhone users use the website until then. This guide is about getting the **Apple developer account** ready early, because Apple's organisation checks are slow, and about the App Store rules that will shape the iOS app.

Steps marked 👤 are for the project lead or a trustee; 🛠 for the developer who builds the iPhone app (the project lead, D-26).

---

## 1. Short version

1. 👤 **Same D-U-N-S number as Google Play.** Request it once through Apple's free tool ([25 §4a](25-play-store.md#4a-d-u-n-s-number-and-website--start-1718-dec)). Nothing extra to do for Apple.
2. 👤 **A working email on ADSA's own domain** (for example `apps@alathurpadidars.in`). Apple requires the enrolling person's work email to be on the organisation's domain. The domain has **no email today** (no MX records on 16 Dec), so this must be set up first.
3. 👤 **Enrol as an organisation** (free to apply). Apple verifies ADSA, then emails you to pay.
4. 👤 **Ask for the fee waiver** while enrolling (§3). If it is not granted, the fee is **US$99 a year**.
5. 🛠 Nothing iPhone-only to build yet, but the Flutter project must **keep building for iPhone** from the start (#42): keep its `ios/` folder, add only packages that support iPhone, and let CI build the iPhone version. Before iPhone step 4, confirm how purchases work on iPhone (§5).

**When to pay:** the yearly fee starts when you buy the membership. Doing the verification now and **buying when iOS work starts** avoids paying for months with no app, unless the fee waiver makes it free anyway.

---

## 2. What Apple needs (organisation account)

| Requirement | What it means for ADSA |
|---|---|
| **Legal entity** | ADSA must be a registered body that can sign contracts (trust or society). Apple does not accept trade names, branches or unregistered groups. Same open point as Google Play: `TODO(lead):` registration certificate and PAN |
| **D-U-N-S number** | The same one used for Google Play. Name and address must match D&B's record exactly |
| **Apple Account with two-factor authentication** | A dedicated ADSA Apple Account, not a student's personal one. Sign in with the ADSA domain email. Recovery phone numbers of two trustees |
| **Legal binding authority** | The person enrolling must be a founder, office bearer, senior project lead, or someone given that authority. If not an office bearer, Apple asks for a **reference** (for example the ADSA president or secretary) who can confirm it |
| **Work email on the organisation's domain** | e.g. `apps@alathurpadidars.in` or the email domain chosen in [24](24-email.md). A forwarding address (Cloudflare Email Routing to a shared inbox) is enough to receive Apple's emails |
| **Public, working website** on that domain | `alathurpadidars.in` must load and clearly belong to ADSA. Social media pages or "domain parked" pages are refused |
| **Documents** | Apple may ask for business documents, sometimes **notarised** copies. Keep the registration certificate ready |
| **Age** | The enrolling person must be an adult |

`TODO(lead):` who enrols (an office bearer is easiest) and which ADSA domain email they will use.

---

## 3. Fee: US$99 a year, or a fee waiver

Apple waives the yearly fee for organisations that:

- are a **registered nonprofit** (recognised by the relevant authority, for example a registered charitable trust or society in India), an **accredited educational institution**, or a **government** entity; and
- have **not** signed Apple's Paid Applications Agreement and **do not sell digital goods or services through any of their apps**.

Our iPhone app would sell nothing inside the app, so ADSA **may** qualify if it is a registered nonprofit. Apple decides case by case and may ask for documents. Tick "request a fee waiver" during enrolment; for an existing membership use the waiver request form (links below). The waiver is re-checked at every yearly renewal. If ADSA ever sells inside the app, the waiver ends.

---

## 4. Enrol step by step (👤, after the D-U-N-S number and domain email exist)

1. Create the **ADSA Apple Account** with the domain email and turn on **two-factor authentication**.
2. Open **developer.apple.com/programs/enroll** (on the web, or in the **Apple Developer** app on an iPhone, iPad or Mac) and sign in.
3. Choose **Organisation**. Enter ADSA's legal name exactly as on the D-U-N-S record, the D-U-N-S number, website, the work email and phone, and your role.
4. Tick **fee waiver** if ADSA is a registered nonprofit (§3).
5. Wait for **Apple Developer Support** to verify. They may phone the enrolling person or the reference; answer quickly. Apple gives no fixed time; plan on one to a few weeks.
6. When Apple emails "next steps": accept the licence agreement and pay (or receive the waiver). Membership is confirmed within about 24 hours.
7. 🛠 Invite the developers in **App Store Connect → Users and Access** with the *Developer* or *App Manager* role; nobody uses the owner (Account Holder) login day to day.
8. 🛠 Record the date, the Team ID and who holds the Account Holder login in [20](20-handover-and-maintenance.md) (never passwords).

---

## 5. App Store rules that will shape the iOS app

| Rule | Why it matters for SUFFA | Plan |
|---|---|---|
| **Payments (3.1.1 / 3.1.3)** | Unlocking paid content inside an app must use Apple in-app purchase (3.1.1). "Reader" apps may let users open content bought elsewhere, but the list is magazines, newspapers, books, audio, music and video, and online courses are judged case by case. "Multiplatform services" may unlock web purchases **only if the same items are also sold through in-app purchase**. Apps must not point users to the web to buy (outside the US storefront) | **Plan default (D-26): Apple in-app purchase**, the same plans as Google Play billing on Android (D-03). Flutter's `in_app_purchase` package covers both stores; the API trusts only Apple's signed App Store Server Notifications (hard rule 5). Apple keeps **15%** under the Small Business Program (proceeds under US$1 million a year; ADSA must enrol), and the fee waiver ends. The other way, a study-only iPhone app with no buy button or link, risks rejection. Still `TODO(lead)` before iPhone step 4, together with D-03's open questions (same price as the website?) + Chartered Accountant |
| **Sign-in (4.8)** | If the app offers **Google sign-in**, Apple requires another privacy-friendly option too (in practice **Sign in with Apple**) | Phone OTP and email OTP are our own sign-in, but the app also offers Google. **Plan (D-26): add Sign in with Apple** on iPhone (Firebase supports it; iPhone step 3) |
| **Account deletion (5.1.1(v))** | Apps with accounts must let users delete the account **inside the app** | Same feature as on Android ([25 §5](25-play-store.md#5-create-the-app-in-play-console--once-the-account-is-verified)) |
| **Minimum functionality (4.2)** | A wrapped website is refused | The Flutter app (player, audio mode, downloads) is a real app |
| **Reviewer login** | App Review needs a working demo login | Same fixed Firebase test number as Android ([25 §8](25-play-store.md#8-sign-in-for-googles-reviewers)) |
| **Privacy** | App Store "privacy nutrition label" and a privacy policy URL | Same answers as Play's data safety form ([25 §7](25-play-store.md#7-data-safety-form-draft-answers--check-against-the-real-app)) |

---

## 6. Building for iPhone (🛠, after the Android app is in review)

- **The same Flutter code** as Android (`apps/mobile`); the iPhone-only parts live in `apps/mobile/ios/`.
- **Which Mac and which Xcode.** Apple menu → About This Mac shows "Chip: Apple M…" or "Processor: Intel".

  | Apple accepts | Builds made with | Runs on |
  |---|---|---|
  | Since 28 Apr 2026 | **Xcode 26** or later | Xcode 26 to 26.3: macOS Sequoia 15.6 or later, Intel or Apple chip. Xcode 26.4 to 26.6: macOS Tahoe 26.2 or later |
  | From **April 2027** | **Xcode 27** (iOS 27 SDK) or later | macOS Tahoe 26.6 or later, **Apple chip only** ("Xcode 27 will only install and run on Apple silicon Macs") |

  **On an Intel Mac:** write and test the app with Xcode 26 on the Mac (simulator, and a cable-connected iPhone while Xcode 26 supports its iOS version). Build and upload the App Store versions in CI on GitHub's Apple-chip macOS machines (runner `xcode-27`). Standard GitHub-hosted runners are free for a public repository; check that this one counts as standard when the CI job is set up. Testers get those builds through TestFlight. An Apple-chip Mac (any M1 or newer) later removes the detour.
- **Lowest iOS version: 15.** Xcode 26.6 and 27 build for iOS 15 and newer.
- **An iPhone for testing.** The simulator on the Mac covers most screens; push notifications and purchases are best tried on a real iPhone (a borrowed one is enough).
- Bundle ID: **`in.alathurpadidars.suffa`**, the same as Android; register it in Certificates, Identifiers & Profiles.
- Signing certificates and the App Store Connect API key go in the password manager and CI secrets, never in the repo.
- Push notifications: an APNs key uploaded to Firebase.
- Testing with **TestFlight** (internal testers in minutes; external testers after a short beta review) before App Review.
- Store listing: name, subtitle, description, keywords, screenshots for 6.9-inch and 6.5-inch iPhones, in English and Malayalam.

---

## 7. Links

| Step | Link |
|---|---|
| D-U-N-S lookup and free request (shared with Google Play) | <https://developer.apple.com/enroll/duns-lookup/> |
| Create an Apple Account | <https://account.apple.com> |
| Turn on two-factor authentication | <https://support.apple.com/102660> |
| Enrol in the Apple Developer Program | <https://developer.apple.com/programs/enroll/> |
| What enrolment needs (organisations) | <https://developer.apple.com/support/enrollment/> |
| Fee waiver rules | <https://developer.apple.com/support/fee-waiver> |
| Fee waiver request (existing members) | <https://developer.apple.com/contact/membership-fee-waiver/> |
| App Review Guidelines | <https://developer.apple.com/app-store/review/guidelines/> |
| App Store Connect (after enrolment) | <https://appstoreconnect.apple.com> |

## 8. Sources (checked 16 and 18 Dec 2026)

- [Apple: Enrollment](https://developer.apple.com/support/enrollment/) (legal entity, D-U-N-S, legal binding authority, domain email, website, US$99)
- [Apple: D-U-N-S Number](https://developer.apple.com/support/d-u-n-s/) (free, up to 5 business days)
- [Apple: Membership fee waivers](https://developer.apple.com/support/fee-waiver) (nonprofits, accredited education, government; no digital sales in apps)
- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (3.1.1, 3.1.3, 4.2, 4.8, 5.1.1(v))
- Checked 18 Dec 2026: [Apple: Xcode versions and the macOS each needs](https://developer.apple.com/support/xcode), [Xcode 27 release notes quoted on Apple's forum](https://developer.apple.com/forums/thread/829619) (Apple silicon only), [GitHub: Xcode 27 runner image](https://github.blog/changelog/2026-10-16-xcode-27-runner-image-generally-available/) (`xcode-27`, Apple silicon), [Apple: Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/) (Xcode 26 since 28 Apr 2026; iOS 13 or later since 9 Sep 2026), [9to5Mac, 10 Sep 2026](https://9to5mac.com/2026/09/10/apple-now-accepting-app-store-submissions-built-for-ios-27-macos-27-more/) (iOS 27 SDK from April 2027; macOS 27 is Apple silicon only), [Xcode 27 requirements](https://blakecrosley.com/blog/xcode-27-release) (macOS Tahoe 26.6, Apple silicon, iOS 15 lowest target), [App Store Small Business Program](https://developer.apple.com/app-store/small-business-program/) (15%, under US$1 million)

Rules change often. Re-check before each step and update this document in the same PR.
