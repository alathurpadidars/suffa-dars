import type { Database } from '@suffa/db';
import { createTestDatabase } from '@suffa/db/testing';
import { type BuildAppOptions, buildApp } from '../src/app';
import type { TokenVerifier, VerifiedToken } from '../src/core/auth';
import { loadRequestUser, type RequestUser } from '../src/core/permissions';
import { loadEnv } from '../src/env';
import { createMemoryEmailProvider } from '../src/providers/email';
import { createStorage } from '../src/providers/storage';

/** Settings for tests: no logs, the website's local address allowed. */
export const testEnv = () => loadEnv({ APP_ENV: 'test' });

let shared: Promise<Database> | undefined;

/**
 * One in-memory PostgreSQL per test file, migrated and seeded with the roles
 * and demo users (packages/db/src/seed). Tests that change data should use
 * their own with createTestDatabase().
 */
export function sharedTestDatabase(): Promise<Database> {
  shared ??= createTestDatabase();
  return shared;
}

/**
 * A stand-in for Firebase in tests: the token "test-token.<uid>" signs in as
 * the Firebase user <uid> (a demo user, e.g. test-token.demo-support, or a new one).
 * Extra claims for a uid can be given in `claims`. Any other token is refused.
 */
export function fakeTokenVerifier(
  claims: Record<string, Partial<VerifiedToken>> = {},
): TokenVerifier {
  return async (idToken) => {
    const uid = /^test-token\.([A-Za-z0-9-]+)$/.exec(idToken)?.[1];
    if (!uid) throw new Error('Invalid test token');
    return {
      uid,
      phoneNumber: null,
      email: null,
      emailVerified: false,
      name: null,
      ...claims[uid],
    };
  };
}

/** The Authorization header for a Firebase user in tests, e.g. signedInAs('demo-support'). */
export const signedInAs = (uid: string) => ({ authorization: `Bearer test-token.${uid}` });

/** Builds the API as the server does, for app.inject() tests. Pass `env` to change a setting. */
export async function buildTestApp(options: Partial<BuildAppOptions> = {}) {
  const db = options.db ?? (await sharedTestDatabase()).db;
  const env = testEnv();
  return buildApp({
    env,
    verifyIdToken: fakeTokenVerifier(),
    storage: createStorage(env),
    email: createMemoryEmailProvider(),
    ...options,
    db,
  });
}

/** A demo user from the seed, with their permissions, e.g. asDemoUser('demo-support'). */
export async function asDemoUser(firebaseUid: string): Promise<RequestUser> {
  const { db } = await sharedTestDatabase();
  const user = await loadRequestUser(db, { firebaseUid });
  if (!user) throw new Error(`No demo user ${firebaseUid}`);
  return user;
}
