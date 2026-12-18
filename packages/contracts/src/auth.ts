import { z } from 'zod';
import { Email, FieldErrorCode, requiredOrInvalid } from './common';

// ---------------------------------------------------------------------------
// Website sign-in: the session cookie, the CSRF token and sign-out.
// Owner: auth module (apps/api/src/modules/auth). Status: IMPLEMENTED (#27).
//
// Decision log D-08: everyone signs in with Firebase. The Android app sends the
// Firebase ID token as `Authorization: Bearer` on every request. The website
// sends it once, here, and gets back an httpOnly session cookie, so the token
// never sits in the browser's storage:
//
//   POST /v1/auth/session   CreateSessionRequest -> Session
//        Sets the session and CSRF cookies. 401 UNAUTHENTICATED (token not
//        valid, expired or revoked), 401 SIGN_IN_TOO_OLD (sign in again),
//        403 ORIGIN_NOT_ALLOWED.
//   GET  /v1/auth/session   -> Session (401 when there is no session cookie)
//        For a page that was reloaded and lost its CSRF token.
//   POST /v1/auth/sign-out  -> 204
//        Clears the cookies and signs the person out on every device.
//
// Sign in with an email code (#28), for the website and the app, when SMS is
// not an option. Neither needs a session or a CSRF token:
//   POST /v1/auth/email-codes        SendEmailCodeRequest -> EmailCodeSent (202)
//        Emails a 6-digit code that works once, for 10 minutes.
//        429 EMAIL_CODE_TOO_MANY_SENT (5 an hour per address), 503 EMAIL_NOT_SENT.
//   POST /v1/auth/email-codes/check  CheckEmailCodeRequest -> EmailCodeSignIn
//        400 EMAIL_CODE_WRONG or EMAIL_CODE_EXPIRED, 429 EMAIL_CODE_TOO_MANY_TRIES.
//        Then sign in to Firebase with `signInWithCustomToken(customToken)`,
//        and on the website send the new ID token to POST /v1/auth/session.
//
// Every request that changes data (POST, PUT, PATCH, DELETE) and is signed in
// with the session cookie must send the CSRF token in the `x-csrf-token`
// header, from one of the website's own addresses (the `Origin` header).
// Otherwise it answers 403 CSRF_FAILED or ORIGIN_NOT_ALLOWED. Fetch with
// `credentials: 'include'`, so the browser sends the cookies.
// ---------------------------------------------------------------------------

/** The header that carries the CSRF token. */
export const CSRF_HEADER = 'x-csrf-token';

export const CreateSessionRequest = z.object({
  /** A fresh Firebase ID token: from a sign-in in the last five minutes. */
  idToken: z.string().min(1).max(8192),
});
export type CreateSessionRequest = z.infer<typeof CreateSessionRequest>;

export const Session = z.object({
  /** Send it as `x-csrf-token` on every request that changes data. Keep it in memory only. */
  csrfToken: z.string().min(32),
  /** When the session ends (UTC). Staff sessions are shorter (decision log D-09). */
  expiresAt: z.iso.datetime(),
});
export type Session = z.infer<typeof Session>;

/** The language of the email comes from the request's Accept-Language (ml or en). */
export const SendEmailCodeRequest = z.object({ email: Email });
export type SendEmailCodeRequest = z.infer<typeof SendEmailCodeRequest>;

export const EmailCodeSent = z.object({
  /** When the code stops working (UTC). */
  expiresAt: z.iso.datetime(),
});
export type EmailCodeSent = z.infer<typeof EmailCodeSent>;

export const CheckEmailCodeRequest = z.object({
  email: Email,
  code: z
    .string({ error: requiredOrInvalid })
    .trim()
    .regex(/^[0-9]{6}$/, { error: FieldErrorCode.invalid }),
});
export type CheckEmailCodeRequest = z.infer<typeof CheckEmailCodeRequest>;

export const EmailCodeSignIn = z.object({
  /** For Firebase's `signInWithCustomToken`. Works for one hour, once. */
  customToken: z.string().min(1),
});
export type EmailCodeSignIn = z.infer<typeof EmailCodeSignIn>;

export const AuthProblemCode = {
  /** 401: the token is older than five minutes. Sign in with Firebase again. */
  signInTooOld: 'SIGN_IN_TOO_OLD',
  /** 403: the CSRF token is missing or does not match. Ask GET /v1/auth/session for it. */
  csrfFailed: 'CSRF_FAILED',
  /** 403: the request came from a site that is not ours. */
  originNotAllowed: 'ORIGIN_NOT_ALLOWED',
  /** 400: the code is not the one we sent. The student may try again. */
  emailCodeWrong: 'EMAIL_CODE_WRONG',
  /** 400: the code is too old, was used already, or a newer one was sent. Ask for a new one. */
  emailCodeExpired: 'EMAIL_CODE_EXPIRED',
  /** 429: five wrong tries. Ask for a new code. */
  emailCodeTooManyTries: 'EMAIL_CODE_TOO_MANY_TRIES',
  /** 429: five codes in the last hour to this address. Wait, or sign in another way. */
  emailCodeTooManySent: 'EMAIL_CODE_TOO_MANY_SENT',
  /** 503: the email could not be sent just now. Try again, or sign in another way. */
  emailNotSent: 'EMAIL_NOT_SENT',
} as const;
