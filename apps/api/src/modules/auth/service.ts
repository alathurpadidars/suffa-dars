import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import type { Db } from '@suffa/db';
import { messages } from '@suffa/i18n';
import { findOrCreateUser, type SignInProvider, type VerifiedToken } from '../../core/auth';
import { ApiProblem } from '../../core/errors';
import { formatMessage, type Locale } from '../../core/locale';
import { MAX_SIGN_IN_AGE_MS, newCsrfToken, sessionLength } from '../../core/session';
import { type EmailProvider, renderEmail } from '../../providers/email';
import {
  addWrongTry,
  countCodesSince,
  latestUnusedCode,
  markCodeUsed,
  saveCode,
} from './repository';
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

// ---- Sign in with an email code (#28) -----------------------------------------

/** A code works for ten minutes, */
export const EMAIL_CODE_LIFETIME_MS = 10 * 60 * 1000;
/** for five wrong tries at most, */
export const EMAIL_CODE_MAX_TRIES = 5;
/** and one address gets at most five codes an hour. */
export const EMAIL_CODES_PER_HOUR = 5;

const HOUR_MS = 60 * 60 * 1000;

function hashCode(code: string, salt: string = randomBytes(16).toString('hex')): string {
  return `${salt}:${createHash('sha256').update(`${salt}:${code}`).digest('hex')}`;
}

function codeMatches(code: string, stored: string): boolean {
  const [salt = ''] = stored.split(':');
  const left = Buffer.from(hashCode(code, salt));
  const right = Buffer.from(stored);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Emails a new 6-digit sign-in code. Anyone may ask (there is no account yet),
 * so the only limit is five codes an hour per address, besides the API's
 * per-address rate limit. The code and the address are never logged.
 */
export async function sendEmailCode(
  db: Db,
  email: EmailProvider,
  input: { address: string; locale: Locale },
  now: Date = new Date(),
): Promise<{ expiresAt: string }> {
  const address = input.address.toLowerCase();
  if (
    (await countCodesSince(db, address, new Date(now.getTime() - HOUR_MS))) >= EMAIL_CODES_PER_HOUR
  ) {
    throw new ApiProblem({
      status: 429,
      code: AuthProblemCode.emailCodeTooManySent,
      title: 'Too many codes',
      detail: 'Wait an hour, or sign in another way.',
    });
  }

  const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
  const expiresAt = new Date(now.getTime() + EMAIL_CODE_LIFETIME_MS);
  await saveCode(db, { email: address, codeHash: hashCode(code), expiresAt }, now);

  const text = messages[input.locale].email;
  const minutes = EMAIL_CODE_LIFETIME_MS / 60_000;
  try {
    await email.send({
      to: address,
      subject: formatMessage(text.signInCode.subject, { code }),
      ...renderEmail({
        paragraphs: [
          text.signInCode.intro,
          formatMessage(text.signInCode.expires, { minutes }),
          text.signInCode.ignore,
        ],
        highlight: code,
        footer: text.footer,
      }),
      category: 'otp',
    });
  } catch {
    throw new ApiProblem({
      status: 503,
      code: AuthProblemCode.emailNotSent,
      title: 'The email could not be sent',
      detail: 'Try again in a minute, or sign in another way.',
    });
  }
  return { expiresAt: expiresAt.toISOString() };
}

/**
 * Checks a code and, when it is right, returns a Firebase custom token for the
 * address. The person has proved the address is theirs, so their Firebase user
 * is marked verified and their account keeps the address (core/auth.ts).
 */
export async function checkEmailCode(
  db: Db,
  signIn: SignInProvider,
  input: { address: string; code: string },
  now: Date = new Date(),
): Promise<{ customToken: string }> {
  const address = input.address.toLowerCase();
  const row = await latestUnusedCode(db, address);
  if (!row || row.expiresAt.getTime() <= now.getTime()) {
    throw new ApiProblem({
      status: 400,
      code: AuthProblemCode.emailCodeExpired,
      title: 'The code has expired',
      detail: 'Ask for a new code.',
    });
  }
  const tooManyTries = () =>
    new ApiProblem({
      status: 429,
      code: AuthProblemCode.emailCodeTooManyTries,
      title: 'Too many wrong codes',
      detail: 'Ask for a new code.',
    });
  if (row.attempts >= EMAIL_CODE_MAX_TRIES) throw tooManyTries();

  if (!codeMatches(input.code, row.codeHash)) {
    if ((await addWrongTry(db, row.id)) >= EMAIL_CODE_MAX_TRIES) throw tooManyTries();
    throw new ApiProblem({
      status: 400,
      code: AuthProblemCode.emailCodeWrong,
      title: 'That code is not right',
    });
  }
  if (!(await markCodeUsed(db, row.id, now))) {
    throw new ApiProblem({
      status: 400,
      code: AuthProblemCode.emailCodeExpired,
      title: 'The code was already used',
      detail: 'Ask for a new code.',
    });
  }
  return { customToken: await signIn.customTokenForEmail(address) };
}
