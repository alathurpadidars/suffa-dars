# 0009 · Android app at launch (study app)

- **Status:** Accepted
- **Date:** 2026-12-11 (1448-07-02)
- **Deciders:** SUFFA Online (project lead)
- **Related:** Q11, H1–H3, ADR 0006

## Context
The first plan was web/PWA at launch and the Flutter app in phase 3. The project lead decided that **at least the Android app is mandatory at launch** (1 Ramadan 1448 ≈ 8 Feb 2027).

## Decision
- Ship a **Flutter Android "study app"** at launch: sign-in (WhatsApp/SMS/email OTP, Google), My Courses, lesson player (HLS, audio mode, resume, progress), notes PDF, schedule, push reminders, minimal Ask a doubt, profile and receipts view.
- **Purchases happen on the website** at launch, to stay within Google Play's rules for digital content. In-app purchase (Play Billing or India's alternative billing) can be evaluated later.
- Live classes come to web and app together in phase 2. Offline downloads in phase 3. iOS in phase 4.

## Consequences
- Needs **1–2 additional developers dedicated to Flutter** from mid-December (total MVP ≈ 430 h vs ≈ 336 h available from 4 developers).
- **Google Play Console** must be opened this week. New *personal* developer accounts must run a closed test with ≥ 12 testers for 14 days before production; an *organisation* account avoids this but needs a D-U-N-S number for the registered entity.
- App must be in closed testing by ≈ 20 Jan 2027 and submitted for production review by ≈ 25 Jan 2027.
- API contracts must be stable early (generated Dart client), so API and app work in parallel.
