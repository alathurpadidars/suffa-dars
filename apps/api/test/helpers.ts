import type { Database } from '@suffa/db';
import { createTestDatabase } from '@suffa/db/testing';
import { type BuildAppOptions, buildApp } from '../src/app';
import { loadRequestUser, type RequestUser } from '../src/core/permissions';
import { loadEnv } from '../src/env';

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

/** Builds the API as the server does, for app.inject() tests. */
export async function buildTestApp(options: Partial<BuildAppOptions> = {}) {
  const db = options.db ?? (await sharedTestDatabase()).db;
  return buildApp({ env: testEnv(), ...options, db });
}

/** A demo user from the seed, with their permissions, e.g. asDemoUser('demo-support'). */
export async function asDemoUser(firebaseUid: string): Promise<RequestUser> {
  const { db } = await sharedTestDatabase();
  const user = await loadRequestUser(db, { firebaseUid });
  if (!user) throw new Error(`No demo user ${firebaseUid}`);
  return user;
}
