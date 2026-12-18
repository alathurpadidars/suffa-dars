import type { Database } from '@suffa/db';
import { createTestDatabase } from '@suffa/db/testing';
import { type BuildAppOptions, buildApp } from '../src/app';
import type { SignInProvider, VerifiedToken } from '../src/core/auth';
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

/** The test stand-in for Firebase, with a way to revoke a person's sessions. */
export type FakeSignIn = SignInProvider & {
  /** The Firebase users whose tokens and sessions were revoked. */
  revoked: Set<string>;
  /** How long each session cookie was made for, by Firebase user. */
  sessionLengths: Map<string, number>;
};

/**
 * A stand-in for Firebase in tests: the token "test-token.<uid>" signs in as
 * the Firebase user <uid> (a demo user, e.g. test-token.demo-support, or a new
 * one), and the session cookie "test-session.<uid>" does the same. Extra
 * claims for a uid can be given in `claims`. Anything else is refused, and so
 * is everything of a uid in `revoked`.
 */
export function fakeSignIn(claims: Record<string, Partial<VerifiedToken>> = {}): FakeSignIn {
  const revoked = new Set<string>();
  const sessionLengths = new Map<string, number>();
  const check = (value: string, kind: 'token' | 'session'): VerifiedToken => {
    const uid = new RegExp(`^test-${kind}\\.([A-Za-z0-9-]+)$`).exec(value)?.[1];
    if (!uid) throw new Error(`Invalid test ${kind}`);
    if (revoked.has(uid)) throw new Error(`The ${kind} was revoked`);
    const now = Date.now();
    return {
      uid,
      phoneNumber: null,
      email: null,
      emailVerified: false,
      name: null,
      authTime: new Date(now),
      expiresAt: new Date(now + 60 * 60 * 1000),
      ...claims[uid],
    };
  };
  return {
    revoked,
    sessionLengths,
    verifyIdToken: async (idToken) => check(idToken, 'token'),
    createSessionCookie: async (idToken, expiresInMs) => {
      const { uid } = check(idToken, 'token');
      sessionLengths.set(uid, expiresInMs);
      return `test-session.${uid}`;
    },
    verifySessionCookie: async (cookie) => check(cookie, 'session'),
    revokeSessions: async (uid) => {
      revoked.add(uid);
    },
    customTokenForEmail: async (email) => `test-custom-token.${email}`,
  };
}

/** The Authorization header for a Firebase user in tests, e.g. signedInAs('demo-support'). */
export const signedInAs = (uid: string) => ({ authorization: `Bearer test-token.${uid}` });

/** The website's address in tests: the default CORS_ORIGINS. */
export const WEBSITE = 'http://localhost:3000';

/** Builds the API as the server does, for app.inject() tests. Pass `env` to change a setting. */
export async function buildTestApp(options: Partial<BuildAppOptions> = {}) {
  const db = options.db ?? (await sharedTestDatabase()).db;
  const env = testEnv();
  return buildApp({
    env,
    signIn: fakeSignIn(),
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
