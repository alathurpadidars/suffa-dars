import type { Db } from '@suffa/db';
import { findOrCreateUser, type SignInProvider, type VerifiedToken } from '../../core/auth';
import { ApiProblem } from '../../core/errors';
import { MAX_SIGN_IN_AGE_MS, newCsrfToken, sessionLength } from '../../core/session';
import { AuthProblemCode } from './schemas';

export type NewSession = {
  /** The Firebase session cookie. */
  session: string;
  csrfToken: string;
  maxAgeMs: number;
  expiresAt: Date;
};

/**
 * Turns a fresh Firebase ID token into a website session. Anyone may sign in,
 * so there is no can() check: the token is the proof. A new person's account
 * is created here, as on their first request with a Bearer token.
 */
export async function startSession(
  db: Db,
  signIn: SignInProvider,
  idToken: string,
  now: Date = new Date(),
): Promise<NewSession> {
  let claims: VerifiedToken;
  try {
    claims = await signIn.verifyIdToken(idToken);
  } catch {
    throw ApiProblem.unauthenticated('The sign-in token is not valid or has expired.');
  }
  // Only a sign-in from the last few minutes may start a long session, so an
  // old token copied from somewhere can't (Firebase's advice).
  if (now.getTime() - claims.authTime.getTime() > MAX_SIGN_IN_AGE_MS) {
    throw new ApiProblem({
      status: 401,
      code: AuthProblemCode.signInTooOld,
      title: 'Sign in again',
    });
  }
  const user = await findOrCreateUser(db, claims);
  const maxAgeMs = sessionLength(user);
  const session = await signIn.createSessionCookie(idToken, maxAgeMs);
  return {
    session,
    csrfToken: newCsrfToken(),
    maxAgeMs,
    expiresAt: new Date(now.getTime() + maxAgeMs),
  };
}
