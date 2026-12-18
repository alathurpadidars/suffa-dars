# 14 · Mobile App (Flutter)

✅ **Decided** (11 Dec 2026, [ADR 0009](decisions/0009-android-app-at-launch.md)): the **Android app is mandatory at launch** (1 Ramadan 1448 ≈ 8 Feb 2027) as a **study app**. Live classes arrive in P2 (with web), offline downloads in P3. **iPhone:** the same Flutter app, built and released by the project lead on his MacBook after the Android app is sent for Google Play review (decision log D-26, [project plan](project-plan.md#later-the-iphone-app)); iPhone users use the website until then. The project must keep building for iPhone from the start (#42).

| Phase | App scope |
|---|---|
| **P1 (launch)** | Sign-in (WhatsApp/SMS/email OTP, Google) · buy a plan with Google Play billing (D-03) · My Courses · lesson player (HLS, audio mode, speed, resume, progress) · notes PDF · schedule (Hijri + local time) · push reminders · Ask a doubt (text) · profile & receipts view |
| **P2** | Live classes (LiveKit) · voice doubts · quizzes · notification centre |
| **P3** | Offline downloads · notes & bookmarks · exams · recitation upload |
| **iPhone (after Android is in review, D-26)** | iOS release · Sign in with Apple · Apple in-app purchase (D-26) |
| **P4** | Certificates |

## 1. Scope

The app is mainly for **studying**. Students can also **buy a plan inside the Android app with Google Play billing** (decision log D-03); the website takes payments with Razorpay. Still open: whether the app price is the same as the website's, and whether plans renew automatically (`TODO(lead)`, ADR 0018 to follow).

| In the app | On the web only |
|---|---|
| Sign in (WhatsApp/SMS/email OTP, Google, Apple on iOS) | Paying with Razorpay (the app uses Google Play billing instead, D-03) |
| Buying a plan with Google Play billing (D-03; Apple in-app purchase on iPhone, D-26) | |
| My Learning, lessons, audio mode, notes | Admin, finance, curriculum management |
| Offline downloads (encrypted) | Teacher grading (P3: maybe in app) |
| Schedule, reminders, push notifications | |
| Doubts (text + voice) | |
| Quizzes | |
| Profile, receipts (view) | |

## 2. Architecture

```
apps/mobile/
├── lib/
│   ├── main.dart
│   ├── app/                 # router (go_router), theme (from design tokens), localization
│   ├── core/                # api client (generated, dio), auth storage, error handling, analytics
│   ├── features/            # one folder per feature, mirroring API modules
│   │   ├── auth/  learning/  lesson_player/  downloads/  schedule/  doubts/  quizzes/  profile/
│   │   └── <feature>/{data,domain,presentation}/
│   └── l10n/                # app_ml.arb, app_en.arb, app_ar.arb
├── test/
└── integration_test/
```

| Concern | Choice |
|---|---|
| State management | **Riverpod** |
| Routing | **go_router** |
| HTTP | **dio** + generated OpenAPI client |
| Video/audio | `video_player` or `media_kit` playing the Cloudflare Stream HLS manifest (signed token from the API), `audio_service` for background audio with lock-screen controls |
| Downloads | `background_downloader`; files encrypted at rest; licence expires with enrolment |
| Secure storage | `flutter_secure_storage` for tokens |
| Push | `firebase_messaging` |
| Phone OTP | `firebase_auth` (`verifyPhoneNumber`): Firebase sends the SMS and reads the code automatically on most Android phones; the app then exchanges the Firebase ID token for our session ([ADR 0012](decisions/0012-firebase-phone-otp.md)). WhatsApp one-tap where supported |
| Firebase setup | `firebase_core` + FlutterFire CLI; `google-services.json` for `suffa-dev` / `suffa-prod` (not committed); SHA-256 fingerprints of debug, upload and Play signing keys registered; App Check with Play Integrity |
| Crash reporting | Sentry Flutter |
| Flutter version | Pinned with **FVM** (`.fvmrc`) |

## 3. Offline and low data

- **Audio-only mode** by default on mobile data (setting).
- Download a whole subject month on Wi-Fi.
- Progress saved offline and synced later (queue).
- Images and PDFs cached.

## 4. Release

| Step | Android | iOS |
|---|---|---|
| Account | Google Play Console **organisation account in ADSA's name** (decided 16 Dec 2026, H3); needs a **D-U-N-S number** (requested free via Apple's D-U-N-S tool by 18 Dec; up to 5 business days). Step-by-step guide: [25](25-play-store.md) | Apple Developer Program (organisation, US$99/yr or fee waiver for a registered nonprofit, same D-U-N-S, ADSA domain email); guide: [26](26-app-store.md) |
| Build | GitHub Actions → signed AAB | GitHub Actions macOS runner or a Mac → IPA |
| Testing | Debug builds to testers from ≈ 5 Jan → internal and closed testing (teachers + 15–20 testers) as soon as the account is verified → production review **by 1 Feb** with managed publishing ([25 §12](25-play-store.md#12-dates-organisation-path)) | TestFlight |
| Store listing | Malayalam + English, screenshots, privacy labels (data safety form) | App Privacy details |
| Signing keys | Stored in password manager + GitHub secrets; **Play App Signing** on | Certificates in password manager |
| Versioning | `YYYY.MM.N+build` | same |
| Force update | API returns minimum supported version; app shows update screen | same |

## 5. Testing

- `flutter analyze` + unit/widget tests in CI on changes to `apps/mobile`.
- `integration_test` for sign-in (Firebase Auth emulator), play lesson, download, ask doubt — run on an emulator in CI nightly.
- Manual test matrix: Android 10+ low-end phone, recent Android, iPhone (when iOS starts); Malayalam and English; large font.

## 6. Developing against a local API

The API runs on the developer's machine, so the app needs a way to reach it ([18](18-environment-setup.md)):

| Device | API base URL |
|---|---|
| Android emulator on the same machine | `http://10.0.2.2:4000` |
| Real phone | Install Tailscale on the phone (your own account), run `tailscale serve --bg 4000` on your machine, use the `https://<machine>.<tailnet>.ts.net` address it prints |
| Another developer's API (pairing with the API owner) | Their `tailscale serve` address |

The base URL is a build-time setting (`--dart-define=API_URL=…`), never hard-coded.
