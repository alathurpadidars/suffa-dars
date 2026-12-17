import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { TokenVerifier } from './auth';

const APP_NAME = 'suffa-api';

/**
 * Checks Firebase ID tokens for one Firebase project. Only the project id is
 * needed, no service account. When FIREBASE_AUTH_EMULATOR_HOST is set (it must
 * be, in development), firebase-admin talks to the local Auth emulator instead
 * of Google, and emulator tokens are not signed: never set it in production
 * (docs/decisions/0012-firebase-phone-otp.md).
 */
export function firebaseTokenVerifier(projectId: string): TokenVerifier {
  const app =
    getApps().find((existing) => existing.name === APP_NAME) ??
    initializeApp({ projectId }, APP_NAME);
  const auth = getAuth(app);
  return async (idToken) => {
    const token = await auth.verifyIdToken(idToken);
    return {
      uid: token.uid,
      phoneNumber: token.phone_number ?? null,
      email: token.email ?? null,
      emailVerified: token.email_verified === true,
      name: typeof token.name === 'string' ? token.name : null,
    };
  };
}
