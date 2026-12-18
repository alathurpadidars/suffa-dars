import { AccountProblemCode } from '@suffa/contracts/account';
import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import type { FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { ApiProblem } from './errors';
import { loadRequestUser, type RequestUser } from './permissions';
import {
  assertAllowedOrigin,
  assertCsrfToken,
  changesData,
  clearSessionCookies,
  SESSION_COOKIE,
} from './session';

const { users } = schema;

/** What the API takes from a verified Firebase ID token or session cookie. */
export type VerifiedToken = {
  /** The Firebase user id; `users.firebase_uid`. */
  uid: string;
  /** E.164, when the person signed in with their phone. */
  phoneNumber: string | null;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  /** When the person last signed in with Firebase. */
  authTime: Date;
  /** When the token or session cookie stops working. */
  expiresAt: Date;
};

/**
 * Firebase Authentication as the API uses it: core/firebase.ts in the server,
 * a stand-in in tests (test/helpers.ts). Every check also refuses tokens and
 * sessions that were revoked (signed out everywhere) or whose user is disabled.
 */
export type SignInProvider = {
  /** Checks a Firebase ID token, or throws. */
  verifyIdToken(idToken: string): Promise<VerifiedToken>;
  /** Turns a checked ID token into a session cookie that lasts `expiresInMs`. */
  createSessionCookie(idToken: string, expiresInMs: number): Promise<string>;
  /** Checks a session cookie, or throws. */
  verifySessionCookie(sessionCookie: string): Promise<VerifiedToken>;
  /** Ends every session and token of this Firebase user, on every device. */
  revokeSessions(uid: string): Promise<void>;
  /**
   * For an email address the person has just proved is theirs (an email code):
   * finds or creates the Firebase user with that address, marks it verified,
   * and returns a custom token to sign in with.
   */
  customTokenForEmail(email: string): Promise<string>;
};

/** How the request was signed in: the app's Bearer token, or the website's session cookie. */
export type SignedInWith = 'bearer' | 'session';

declare module 'fastify' {
  interface FastifyInstance {
    /** Firebase sign-in, for the auth module's routes. Other modules never need it. */
    signIn: SignInProvider;
    /** Our own sites (CORS_ORIGINS): the only ones that may use the session cookie. */
    allowedOrigins: readonly string[];
  }
  interface FastifyRequest {
    /** The signed-in person, or null. Services pass it to can() (src/core/permissions.ts). */
    user: RequestUser | null;
    signedInWith: SignedInWith | null;
    /** When the session or token ends; null when signed out. */
    signedInUntil: Date | null;
  }
  interface FastifyContextConfig {
    /**
     * false only for the routes that start or end a session (modules/auth):
     * they check the Origin themselves, and a page that lost its CSRF token
     * must still be able to sign in again or sign out.
     */
    csrf?: boolean;
  }
}

/**
 * Sign-in (docs/decision-log.md D-08), on every request:
 * - The Android app sends the Firebase ID token as `Authorization: Bearer <token>`.
 *   When the header is there, the token must be valid, or the request answers 401.
 * - The website sends the session cookie (core/session.ts). A request that
 *   changes data must also come from one of our sites with the CSRF token,
 *   or it answers 403. A session that has ended or was revoked counts as
 *   signed out, and its cookies are removed.
 * - With neither, `request.user` is null and only public routes answer.
 * The first request of a new Firebase user creates their `users` row.
 */
export const authPlugin = fp<{ signIn: SignInProvider; allowedOrigins: readonly string[] }>(
  async (app, { signIn, allowedOrigins }) => {
    app.decorate('signIn', signIn);
    app.decorate('allowedOrigins', allowedOrigins);
    app.decorateRequest('user', null);
    app.decorateRequest('signedInWith', null);
    app.decorateRequest('signedInUntil', null);
    app.addHook('onRequest', async (request, reply) => {
      const token = bearerToken(request);
      if (token !== null) {
        let claims: VerifiedToken;
        try {
          claims = await signIn.verifyIdToken(token);
        } catch (err) {
          logRefusal(request, err, 'Sign-in token refused');
          throw ApiProblem.unauthenticated('The sign-in token is not valid or has expired.');
        }
        request.user = await findOrCreateUser(app.db, claims);
        request.signedInWith = 'bearer';
        request.signedInUntil = claims.expiresAt;
        return;
      }

      const session = request.cookies[SESSION_COOKIE];
      if (!session) return;
      // Checked before the session itself, so a forged request costs no Firebase call.
      if (changesData(request) && request.routeOptions.config.csrf !== false) {
        assertAllowedOrigin(request, allowedOrigins);
        assertCsrfToken(request);
      }
      let claims: VerifiedToken;
      try {
        claims = await signIn.verifySessionCookie(session);
      } catch (err) {
        logRefusal(request, err, 'Session cookie refused');
        clearSessionCookies(reply);
        return;
      }
      request.user = await findOrCreateUser(app.db, claims);
      request.signedInWith = 'session';
      request.signedInUntil = claims.expiresAt;
    });
  },
  { name: 'suffa-auth', dependencies: ['suffa-db', '@fastify/cookie'] },
);

/** The reason helps a developer; the token itself is never logged. */
function logRefusal(request: FastifyRequest, err: unknown, message: string) {
  request.log.info({ reason: err instanceof Error ? err.message : 'unknown' }, message);
}

/** The token in `Authorization: Bearer <token>`, or null when there is none. */
function bearerToken(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (!header) return null;
  const match = /^Bearer ([A-Za-z0-9._~+/-]+=*)$/.exec(header);
  if (!match?.[1]) throw ApiProblem.unauthenticated('Send the sign-in token as "Bearer <token>".');
  return match[1];
}

/** Loads the person for a verified token, creating them on their first request. */
export async function findOrCreateUser(db: Db, claims: VerifiedToken): Promise<RequestUser> {
  const found = await loadRequestUser(db, { firebaseUid: claims.uid });
  if (found) return found;

  const [existing] = await db
    .select({ status: users.status })
    .from(users)
    .where(eq(users.firebaseUid, claims.uid));
  if (existing) throw ApiProblem.unauthenticated('This account has been closed.');

  try {
    await db
      .insert(users)
      .values({
        firebaseUid: claims.uid,
        phoneE164: claims.phoneNumber,
        // Only an address Firebase has checked, so nobody can claim someone else's.
        email: claims.emailVerified ? claims.email : null,
        displayName: claims.name,
      })
      .onConflictDoNothing({ target: users.firebaseUid });
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new ApiProblem({
        status: 409,
        code: AccountProblemCode.accountConflict,
        title: 'Account conflict',
        detail: 'This phone number or email already belongs to another account. Contact support.',
      });
    }
    throw err;
  }

  const created = await loadRequestUser(db, { firebaseUid: claims.uid });
  if (!created) throw new Error('The new account could not be loaded');
  return created;
}

function isUniqueViolation(err: unknown): boolean {
  // PostgreSQL's unique_violation, on the error or on the driver error inside it.
  let current: unknown = err;
  for (let depth = 0; depth < 5 && typeof current === 'object' && current !== null; depth++) {
    if ((current as { code?: unknown }).code === '23505') return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}
