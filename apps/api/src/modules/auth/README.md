# Module: auth

Website sign-in: turning a Firebase sign-in into a session cookie, the CSRF token, and sign-out. And sign-in with a code sent by email, for the website and the app. Decision: [decision log](../../../../../docs/decision-log.md) D-08 and D-09. Contract: [`packages/contracts/src/auth.ts`](../../../../../packages/contracts/src/auth.ts).

|                 |                                                                                  |
| --------------- | -------------------------------------------------------------------------------- |
| **Owner**       | Lane 2, sign-in and payments (Muhammed Navar). TODO(lead): name the backup owner |
| **Tables**      | `email_codes` (`packages/db/src/schema/auth.ts`)                                 |
| **Events sent** | None                                                                             |
| **Permissions** | None: anyone may sign in or out. The Firebase token is the proof                 |

The check on every request is in `src/core/auth.ts` and `src/core/session.ts` (lane 1), because every module needs it. This module has the three routes that start, show and end a session.

## Endpoints

| Method and path                   | Answer                                                                                                                                                                                                                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /v1/auth/session`           | Takes a Firebase ID token from a sign-in in the last 5 minutes. Sets the `suffa_session` and `suffa_csrf` cookies and answers `Session` (the CSRF token and when the session ends). 401 for a bad, revoked or old token (`SIGN_IN_TOO_OLD`); 403 `ORIGIN_NOT_ALLOWED` from any other site |
| `GET /v1/auth/session`            | The CSRF token again, for a page that was reloaded. 401 without a session cookie                                                                                                                                                                                                          |
| `POST /v1/auth/sign-out`          | Removes both cookies and revokes the person's Firebase sessions, so they are signed out on every device (the Android app too). 204                                                                                                                                                        |
| `POST /v1/auth/email-codes`       | Emails a 6-digit code to `{ email }`, in the language of `Accept-Language`. 202 with when it ends. 429 `EMAIL_CODE_TOO_MANY_SENT` after 5 codes an hour to one address; 503 `EMAIL_NOT_SENT`                                                                                              |
| `POST /v1/auth/email-codes/check` | `{ email, code }`. Answers a Firebase custom token. 400 `EMAIL_CODE_WRONG` or `EMAIL_CODE_EXPIRED`; 429 `EMAIL_CODE_TOO_MANY_TRIES` after 5 wrong tries                                                                                                                                   |

## How the website uses it

1. Sign in with the Firebase web SDK (SMS, Google, or an email code from #28).
2. `POST /v1/auth/session` with `{ idToken }`, using `fetch(…, { credentials: 'include' })`. Keep the `csrfToken` from the answer in memory (never in `localStorage`).
3. Call the API with `credentials: 'include'`. On every `POST`, `PUT`, `PATCH` or `DELETE`, send the header `x-csrf-token: <csrfToken>`.
4. After a page reload, get the token again with `GET /v1/auth/session` (401 means: show the sign-in page).
5. Sign out with `POST /v1/auth/sign-out`, then sign out of the Firebase web SDK too.

The Android app does none of this: it sends `Authorization: Bearer <ID token>` on every request, which needs no cookie and no CSRF token.

## Signing in with an email code

For students without SMS (decision log D-08), on the website and in the app:

1. `POST /v1/auth/email-codes` with `{ email }`. The student gets a 6-digit code (in development it shows in Mailpit, `http://ramshad-pc:8025`).
2. `POST /v1/auth/email-codes/check` with `{ email, code }`. The answer is a Firebase custom token.
3. Sign in to Firebase with `signInWithCustomToken(customToken)`. The website then sends the new ID token to `POST /v1/auth/session` as above; the app uses it as its Bearer token.

The address becomes the Firebase user's verified email, so the student's SUFFA account keeps it. Someone who used Google with the same address gets the same Firebase user, and so the same account.

Rules: a code works once, for 10 minutes; 5 wrong tries end it; a newer code replaces it; one address gets at most 5 codes an hour. Only a salted hash of the code is stored, and neither the code nor the address is logged. The email text is in `packages/i18n/messages/*/email.json`.

## Rules

- **Cookies** are httpOnly (page scripts can't read them), Secure and SameSite=Lax. On a laptop, open the website at `http://localhost:3000` and the API at `http://localhost:4000` (not `127.0.0.1`), so both are the same site and the browser sends the cookies. Chrome and Firefox accept Secure cookies on `localhost`; Safari does not.
- **Session length:** 14 days for students, 12 hours for staff (anyone with a permission beyond watching lessons and asking doubts), decision log D-09. Constants in `src/core/session.ts`.
- **Revoked** tokens and sessions, and disabled Firebase users, are refused on every request (one call to Firebase each time).
- **CSRF:** a change signed in by the session cookie must send the CSRF token that matches the `suffa_csrf` cookie, from an address in `CORS_ORIGINS`. Otherwise 403 `CSRF_FAILED` or `ORIGIN_NOT_ALLOWED`. Starting a session and signing out check only the address, so a page that lost its token can still do both.
- A session cookie that has ended or was revoked counts as signed out, and the API removes it.
- TODO(lead): outside the emulator, Firebase needs Google credentials (a service account) to make session cookies. Set it up with the hosting (#22, #23).
