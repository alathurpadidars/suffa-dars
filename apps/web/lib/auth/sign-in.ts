'use client';

import {
  type ConfirmationResult,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { studentApi } from '../api/student';
import { firebaseAuth } from './firebase';

/**
 * Website sign-in with Firebase Authentication (ADR 0015, issue #36): Firebase checks
 * the SMS code or the Google account, then the API swaps Firebase's ID token for our
 * session cookie (POST /v1/auth/session). Firebase is only the door; who the student
 * is and what they may see stays in our API.
 */

/** What a screen says when a step fails. Never Firebase's own English text. */
export type SignInProblem =
  | 'invalidPhone'
  | 'wrongCode'
  | 'codeExpired'
  | 'tooManyTries'
  | 'cancelled'
  | 'offline'
  | 'failed';

const problems: Record<string, SignInProblem> = {
  'auth/invalid-phone-number': 'invalidPhone',
  'auth/missing-phone-number': 'invalidPhone',
  'auth/invalid-verification-code': 'wrongCode',
  'auth/missing-verification-code': 'wrongCode',
  'auth/code-expired': 'codeExpired',
  'auth/invalid-verification-id': 'codeExpired',
  'auth/too-many-requests': 'tooManyTries',
  'auth/quota-exceeded': 'tooManyTries',
  'auth/popup-closed-by-user': 'cancelled',
  'auth/cancelled-popup-request': 'cancelled',
  'auth/user-cancelled': 'cancelled',
  'auth/network-request-failed': 'offline',
};

/** Turns any error from Firebase or the API into one of the screen's messages. */
export function signInProblem(error: unknown): SignInProblem {
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  return problems[code] ?? 'failed';
}

async function startSession(user: User) {
  // A fresh token: the API refuses one older than five minutes (SIGN_IN_TOO_OLD).
  return studentApi().startSession(await user.getIdToken(true));
}

/**
 * Sends the SMS code. `buttonId` is the button that sends it: Firebase puts an
 * invisible reCAPTCHA on it, so robots cannot send SMS at our cost.
 */
export async function sendSmsCode(phoneE164: string, buttonId: string) {
  const auth = firebaseAuth();
  const verifier = new RecaptchaVerifier(auth, buttonId, { size: 'invisible' });
  try {
    return await signInWithPhoneNumber(auth, phoneE164, verifier);
  } finally {
    verifier.clear();
  }
}

/** Checks the SMS code, then starts our session. */
export async function confirmSmsCode(confirmation: ConfirmationResult, code: string) {
  const credential = await confirmation.confirm(code);
  return startSession(credential.user);
}

/** Google's own window, then our session. */
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(firebaseAuth(), provider);
  return startSession(credential.user);
}
