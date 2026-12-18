import { getApps, initializeApp } from 'firebase-admin/app';
import { type DecodedIdToken, getAuth } from 'firebase-admin/auth';
import type { SignInProvider, VerifiedToken } from './auth';

const APP_NAME = 'suffa-api';

/**
 * Firebase Authentication for one Firebase project. When
 * FIREBASE_AUTH_EMULATOR_HOST is set (it must be, in development),
 * firebase-admin talks to the local Auth emulator instead of Google, and
 * emulator tokens are not signed: never set it in production
 * (docs/decisions/0012-firebase-phone-otp.md).
 *
 * Checking tokens needs only the project id. Session cookies, custom tokens
 * and user lookups need Google credentials outside the emulator:
 * TODO(lead): give the staging and production hosts a service account for
 * Firebase Auth (#22, #23).
 */
export function firebaseSignIn(projectId: string): SignInProvider {
  const app =
    getApps().find((existing) => existing.name === APP_NAME) ??
    initializeApp({ projectId }, APP_NAME);
  const auth = getAuth(app);
  // `true`: also refuse revoked tokens and disabled users (one call to Firebase).
  const checkRevoked = true;
  return {
    verifyIdToken: async (idToken) => toVerified(await auth.verifyIdToken(idToken, checkRevoked)),
    createSessionCookie: (idToken, expiresInMs) =>
      auth.createSessionCookie(idToken, { expiresIn: expiresInMs }),
    verifySessionCookie: async (cookie) =>
      toVerified(await auth.verifySessionCookie(cookie, checkRevoked)),
    revokeSessions: (uid) => auth.revokeRefreshTokens(uid),
    customTokenForEmail: async (email) => {
      const user = await auth.getUserByEmail(email).catch(async (err: unknown) => {
        if ((err as { code?: unknown }).code !== 'auth/user-not-found') throw err;
        return auth.createUser({ email, emailVerified: true });
      });
      if (!user.emailVerified) await auth.updateUser(user.uid, { emailVerified: true });
      return auth.createCustomToken(user.uid);
    },
  };
}

function toVerified(token: DecodedIdToken): VerifiedToken {
  return {
    uid: token.uid,
    phoneNumber: token.phone_number ?? null,
    email: token.email ?? null,
    emailVerified: token.email_verified === true,
    name: typeof token.name === 'string' ? token.name : null,
    authTime: new Date(token.auth_time * 1000),
    expiresAt: new Date(token.exp * 1000),
  };
}
