import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { CookieSerializeOptions } from '@fastify/cookie';
import { AuthProblemCode, CSRF_HEADER } from '@suffa/contracts/auth';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ApiProblem } from './errors';
import type { RequestUser } from './permissions';

/**
 * The website's session (docs/decision-log.md D-08). The website sends a fresh
 * Firebase ID token to POST /v1/auth/session (modules/auth) and gets two cookies:
 * - `suffa_session`: the Firebase session cookie, which signs in every request;
 * - `suffa_csrf`: a random CSRF token, which the website also gets in the
 *   response body and sends back in the `x-csrf-token` header.
 * Both are httpOnly (page scripts can't read them), Secure and SameSite=Lax.
 * A request that changes data with the session cookie must send the matching
 * header from one of our own sites (`Origin`). Another site can't read the
 * token, so it can't make such a request in the student's name.
 */
export const SESSION_COOKIE = 'suffa_session';
export const CSRF_COOKIE = 'suffa_csrf';

/** Students stay signed in on the website for 14 days (Firebase allows at most 14). */
export const STUDENT_SESSION_MS = 14 * 24 * 60 * 60 * 1000;
/** Staff sessions are shorter (decision log D-09). */
export const STAFF_SESSION_MS = 12 * 60 * 60 * 1000;

/** A Firebase ID token older than this can't start a session: sign in again. */
export const MAX_SIGN_IN_AGE_MS = 5 * 60 * 1000;

/** What students may do. Anyone who holds any other permission counts as staff. */
const STUDENT_PERMISSIONS = new Set(['lesson.watch', 'doubt.ask']);

/** How long a new session lasts for this person. */
export function sessionLength(user: RequestUser): number {
  const staff = user.grants.some((grant) => !STUDENT_PERMISSIONS.has(grant.permission));
  return staff ? STAFF_SESSION_MS : STUDENT_SESSION_MS;
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** POST, PUT, PATCH and DELETE change data; GET, HEAD and OPTIONS must not. */
export function changesData(request: FastifyRequest): boolean {
  return !SAFE_METHODS.has(request.method);
}

const cookieOptions = (maxAgeMs: number): CookieSerializeOptions => ({
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
  maxAge: Math.floor(maxAgeMs / 1000),
});

export function newCsrfToken(): string {
  return randomBytes(32).toString('base64url');
}

/** Sets both cookies after a sign-in. */
export function setSessionCookies(
  reply: FastifyReply,
  cookies: { session: string; csrfToken: string; maxAgeMs: number },
) {
  reply.setCookie(SESSION_COOKIE, cookies.session, cookieOptions(cookies.maxAgeMs));
  reply.setCookie(CSRF_COOKIE, cookies.csrfToken, cookieOptions(cookies.maxAgeMs));
}

/** Sets a new CSRF cookie for a session that lost it. */
export function setCsrfCookie(reply: FastifyReply, csrfToken: string, maxAgeMs: number) {
  reply.setCookie(CSRF_COOKIE, csrfToken, cookieOptions(maxAgeMs));
}

/** Removes both cookies: at sign-out, or when the session has ended. */
export function clearSessionCookies(reply: FastifyReply) {
  const { maxAge: _unused, ...options } = cookieOptions(0);
  reply.clearCookie(SESSION_COOKIE, options);
  reply.clearCookie(CSRF_COOKIE, options);
}

/**
 * 403 ORIGIN_NOT_ALLOWED unless the request comes from one of our own sites
 * (CORS_ORIGINS). Browsers always send `Origin` with POST, PUT, PATCH and DELETE.
 */
export function assertAllowedOrigin(request: FastifyRequest, allowedOrigins: readonly string[]) {
  const origin = request.headers.origin;
  if (typeof origin !== 'string' || !allowedOrigins.includes(origin)) {
    throw new ApiProblem({
      status: 403,
      code: AuthProblemCode.originNotAllowed,
      title: 'Not allowed from this site',
    });
  }
}

/** 403 CSRF_FAILED unless the `x-csrf-token` header matches the CSRF cookie. */
export function assertCsrfToken(request: FastifyRequest) {
  const header = request.headers[CSRF_HEADER];
  const cookie = request.cookies[CSRF_COOKIE];
  if (typeof header !== 'string' || !cookie || !sameText(header, cookie)) {
    throw new ApiProblem({
      status: 403,
      code: AuthProblemCode.csrfFailed,
      title: 'The page is out of date',
      detail: 'Send the CSRF token from GET /v1/auth/session in the x-csrf-token header.',
    });
  }
}

/** Compares two secrets in constant time, so the time taken gives nothing away. */
function sameText(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
