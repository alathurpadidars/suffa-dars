# 0015 · Firebase Authentication for all sign-in

- **Status:** Accepted (the project lead's decision D-08, 17 Dec 2026). Supersedes [0005](0005-better-auth.md). Extends [0012](0012-firebase-phone-otp.md)
- **Date:** 2026-12-18 (Hijri: 1448-07-09)
- **Deciders:** SUFFA Online (project lead)
- **Related:** D-08 in [decision log](../decision-log.md), [0008](0008-sign-in-methods.md), [0012](0012-firebase-phone-otp.md), [0010](0010-local-first-development.md), issue #48

## Context
[ADR 0005](0005-better-auth.md) chose Better Auth, a library that runs inside our API, for every sign-in method except SMS. [ADR 0012](0012-firebase-phone-otp.md) then moved SMS codes to Firebase, and kept Better Auth for email codes and Google. That leaves two sign-in systems to run, two sets of tables and two sets of security updates for a team of student developers who rotate every few years.

The project lead decided on 17 Dec 2026 (D-08) that Firebase Authentication handles **every** sign-in method. Firebase is used only to prove who the person is. Our API checks the Firebase token, and users, roles, permissions and sessions stay in our own PostgreSQL database.

## Options considered
1. **Firebase Authentication for every method** (decided). One vendor for sign-in, the same Firebase project for SMS, Google and email, and the Firebase Auth emulator for development. Costs: the sign-in methods follow what Firebase offers, and phone numbers and emails are processed by Google.
2. **Better Auth for everything except SMS** (ADR 0005 plus ADR 0012). Keeps sign-in data in our own database, but two systems to maintain, and the library's security fixes must be applied by us.
3. **Clerk or Auth0** (hosted). Monthly per-user costs, and user data outside our database.

## Decision
- **Every sign-in method uses Firebase Authentication:** SMS code, Google and email. WhatsApp code comes later and stays on the WhatsApp Business Platform, because Firebase cannot send it ([ADR 0008](0008-sign-in-methods.md)).
- **The API is the only place that trusts Firebase.** It verifies the Firebase token with the Admin SDK, then finds or creates **our** user and starts **our** session. Roles and permissions come only from our database ([ADR 0003](0003-api-owns-business-logic.md)).
- **On the web,** the API sets a Firebase **session cookie** (`httpOnly`, `Secure`, `SameSite=Lax`). Every request that changes data must send a **CSRF token**, and the API checks the `Origin` header.
- **In the Android app,** the app sends the Firebase ID token on each request as `Authorization: Bearer`.
- **Development** uses the Firebase Auth emulator on each laptop ([ADR 0010](0010-local-first-development.md)). The API refuses to start in production if the emulator setting is present.
- **Better Auth is removed** from the project. [ADR 0005](0005-better-auth.md) is marked superseded and its text is kept as history.

## Consequences
- **Easier:** one sign-in system to learn, secure and update. No sign-in library to patch by hand. New sign-in methods are switched on in the Firebase console.
- **Harder:** the email sign-in flow must be rebuilt on Firebase. Firebase's email sign-in works with a link or a password, not the 6-digit code that the old plan described. `TODO(lead): choose the email sign-in method (a link, a password, or a code built on top of Firebase)`. Until then the email sign-in section of [24-email](../24-email.md#4-sign-in-with-an-email-code) is marked as pending.
- Firebase's own emails are sent from Firebase's sender, not from our domain. `TODO(lead): confirm this is acceptable once the sending domain is known (Q9)`.
- The privacy page must list Google (Firebase) as a processor for sign-in data ([19](../19-security-privacy-legal.md)).
- Firebase must be on the Blaze plan with a budget alert, as [ADR 0012](0012-firebase-phone-otp.md) already requires.
- Revisit if Firebase's pricing or terms change, or if the project needs sign-in that Firebase cannot offer. Replacing Firebase means replacing the one adapter that verifies tokens.
