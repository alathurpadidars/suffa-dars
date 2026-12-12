# 0012 · Firebase Authentication for mobile-number (SMS) OTP

- **Status:** Accepted
- **Date:** 2026-12-11 (1448-07-02)
- **Deciders:** SUFFA Online (project lead)
- **Related:** B4 · supersedes the SMS provider choice in [0008](0008-sign-in-methods.md) · [0005](0005-better-auth.md)

## Context
[ADR 0008](0008-sign-in-methods.md) requires phone OTP and WhatsApp OTP at launch and planned SMS through an India DLT-registered provider plus an international provider. DLT registration needs the legal entity's papers and takes weeks. The project lead chose **Firebase for mobile OTP**.

## Options considered
1. **Firebase Authentication phone sign-in** — Google sends and checks the code. SDKs for web and Flutter, automatic code reading on Android, no DLT registration by us, works in most countries. Costs more per SMS in India, and phone numbers are shared with Google.
2. **Our own OTP through SMS providers** (previous plan) — cheapest per SMS in India, but two providers, DLT paperwork and our own abuse controls.

## Decision
- **SMS OTP is done by Firebase Authentication** on web and in the Android app.
- Firebase is used **only to prove that the person holds the phone number**. It is not our user database:
  1. The app or web page runs the Firebase phone flow and receives a Firebase ID token.
  2. It sends that token to our API (`POST /v1/auth/firebase/exchange`).
  3. The API verifies the token with the Firebase Admin SDK, reads the verified phone number, finds or creates **our** user, and starts **our** session (Better Auth).
- Users, roles, permissions and sessions stay in our PostgreSQL database. Business logic stays in the API.
- **WhatsApp OTP is unchanged**: Firebase cannot send it, so it still goes through the WhatsApp Business Platform with our own code generation ([ADR 0008](0008-sign-in-methods.md)). Email OTP and Google sign-in stay in Better Auth.
- **Timing** (project lead, same evening: "later; currently everything runs locally with Docker and Tailscale"): no Firebase project is created yet. Phone sign-in is built against the **Firebase Auth emulator**, which runs on the developer's machine without a Google project or billing.
- Later, two Firebase projects: `suffa-dev` (before the first real SMS test, about 26 Dec) and `suffa-prod` (before admissions open). `suffa-dev` uses Firebase **test phone numbers** with fixed codes, so no SMS is sent or paid for.

## Consequences
- **No DLT registration and no SMS provider accounts.** Those tasks leave the timeline.
- Firebase must be on the **pay-as-you-go (Blaze) plan** to send verification SMS. Set a budget alert on day one.
- **Price** (Google's list, checked 11 Dec 2026): India $0.07, UAE $0.09, Saudi Arabia $0.18, Qatar $0.20, Kuwait $0.23, Oman $0.11, Bahrain $0.04 per SMS. The first 10 SMS a day are free. To keep the count low: sessions last 90 days, WhatsApp OTP is the default button once Meta approves it, and email and Google sign-in are offered beside it.
- **Abuse controls are Firebase settings**, and they are mandatory before launch: SMS region policy (allow only the countries where our students live), App Check with Play Integrity on Android, and reCAPTCHA on web.
- Android needs the app's SHA-256 fingerprints registered in Firebase for every signing key (debug, upload, Play App Signing).
- Phone numbers are processed by Google. Add Google (Firebase) to the list of processors on the privacy page and to the consent text ([19](../19-security-privacy-legal.md)).
- The API must refuse to start in production if `FIREBASE_AUTH_EMULATOR_HOST` is set, because emulator tokens are not signed.
- The exchange endpoint is the only place that trusts Firebase. Replacing Firebase later means replacing that one adapter.
- Revisit if SMS cost passes ₹5,000 a month, or if delivery to a major carrier fails for more than a day.
