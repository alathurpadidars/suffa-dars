import { AccountProblemCode } from '@suffa/contracts/account';
import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import type { FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { ApiProblem } from './errors';
import { loadRequestUser, type RequestUser } from './permissions';

const { users } = schema;

/** What the API takes from a verified Firebase ID token. */
export type VerifiedToken = {
  /** The Firebase user id; `users.firebase_uid`. */
  uid: string;
  /** E.164, when the person signed in with their phone. */
  phoneNumber: string | null;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
};

/** Checks a Firebase ID token and returns its claims, or throws if it is not valid. */
export type TokenVerifier = (idToken: string) => Promise<VerifiedToken>;

declare module 'fastify' {
  interface FastifyRequest {
    /** The signed-in person, or null. Services pass it to can() (src/core/permissions.ts). */
    user: RequestUser | null;
  }
}

/**
 * Sign-in (docs/decision-log.md D-08). The Android app, and for now the website,
 * send the Firebase ID token as `Authorization: Bearer <token>`. When the header
 * is there, the token must be valid, or the request answers 401; when it is not,
 * `request.user` is null and only public routes answer. The first request of a
 * new Firebase user creates their `users` row.
 *
 * Phase 2 adds the website's session cookie with a CSRF token, and checks for
 * revoked tokens.
 */
export const authPlugin = fp<{ verifyIdToken: TokenVerifier }>(
  async (app, { verifyIdToken }) => {
    app.decorateRequest('user', null);
    app.addHook('onRequest', async (request) => {
      const token = bearerToken(request);
      if (token === null) return;
      let claims: VerifiedToken;
      try {
        claims = await verifyIdToken(token);
      } catch (err) {
        // The reason helps a developer; the token itself is never logged.
        request.log.info(
          { reason: err instanceof Error ? err.message : 'unknown' },
          'Sign-in token refused',
        );
        throw ApiProblem.unauthenticated('The sign-in token is not valid or has expired.');
      }
      request.user = await findOrCreateUser(app.db, claims);
    });
  },
  { name: 'suffa-auth', dependencies: ['suffa-db'] },
);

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
