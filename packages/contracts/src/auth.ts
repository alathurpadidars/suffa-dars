import { z } from 'zod';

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

export const AuthProblemCode = {
  /** 401: the token is older than five minutes. Sign in with Firebase again. */
  signInTooOld: 'SIGN_IN_TOO_OLD',
  /** 403: the CSRF token is missing or does not match. Ask GET /v1/auth/session for it. */
  csrfFailed: 'CSRF_FAILED',
  /** 403: the request came from a site that is not ours. */
  originNotAllowed: 'ORIGIN_NOT_ALLOWED',
} as const;
