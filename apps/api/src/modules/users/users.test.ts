import { Account } from '@suffa/contracts/account';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { buildTestApp, fakeTokenVerifier, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';
import type { VerifiedToken } from '../../core/auth';

const { users } = schema;

let app: App | undefined;
let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await app?.close();
  await close?.();
  app = undefined;
  close = undefined;
});

/** An app on its own database, for tests that create or change accounts. */
async function freshApp(claims: Record<string, Partial<VerifiedToken>> = {}) {
  const database = await createTestDatabase();
  close = database.close;
  app = await buildTestApp({ db: database.db, verifyIdToken: fakeTokenVerifier(claims) });
  return { app, db: database.db };
}

const account = (headers: Record<string, string> = {}) =>
  (app as App).inject({ method: 'GET', url: '/v1/me/account', headers });

describe('GET /v1/me/account', () => {
  it('answers 401 when nobody is signed in', async () => {
    app = await buildTestApp();
    const res = await account();
    expect(res.statusCode).toBe(401);
    expect(Problem.parse(res.json()).code).toBe('UNAUTHENTICATED');
  });

  it('answers 401 for a token that is not valid, or not sent as Bearer', async () => {
    app = await buildTestApp();
    for (const authorization of ['Bearer not-a-real-token', 'Basic dXNlcjpwdw==', 'Bearer']) {
      const res = await account({ authorization });
      expect(res.statusCode).toBe(401);
      expect(res.headers['content-type']).toContain('application/problem+json');
    }
  });

  it('gives a staff member their permissions, without the women’s track unless granted', async () => {
    app = await buildTestApp();
    const support = Account.parse((await account(signedInAs('demo-support'))).json());
    expect(support.permissions).toContain('student.view');
    expect(support.permissions).not.toContain('women_track.view');
    const supportWomen = Account.parse((await account(signedInAs('demo-support-women'))).json());
    expect(supportWomen.permissions).toContain('women_track.view');
  });

  it('is never cached', async () => {
    app = await buildTestApp();
    const res = await account(signedInAs('demo-student-women'));
    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(Account.parse(res.json())).toMatchObject({ track: 'women', profileComplete: true });
  });
});

describe('first sign-in', () => {
  it('creates the account once, from the phone number in the token', async () => {
    const { db } = await freshApp({ 'new-phone-user': { phoneNumber: '+971500000001' } });
    const first = Account.parse((await account(signedInAs('new-phone-user'))).json());
    expect(first).toMatchObject({
      phone: '+971500000001',
      email: null,
      gender: null,
      track: null,
      profileComplete: false,
      permissions: [],
      status: 'active',
    });
    const again = Account.parse((await account(signedInAs('new-phone-user'))).json());
    expect(again.id).toBe(first.id);
    expect(await db.$count(users, eq(users.firebaseUid, 'new-phone-user'))).toBe(1);
  });

  it('keeps an email only when Firebase has verified it', async () => {
    await freshApp({
      unverified: { email: 'someone@example.test', emailVerified: false },
      verified: { email: 'checked@example.test', emailVerified: true },
    });
    expect(Account.parse((await account(signedInAs('unverified'))).json()).email).toBeNull();
    expect(Account.parse((await account(signedInAs('verified'))).json()).email).toBe(
      'checked@example.test',
    );
  });

  it('answers 409 ACCOUNT_CONFLICT when the phone number belongs to another account', async () => {
    const { db } = await freshApp({ 'second-user': { phoneNumber: '+919000000002' } });
    await db
      .update(users)
      .set({ phoneE164: '+919000000002' })
      .where(eq(users.firebaseUid, 'demo-student-men'));
    const res = await account(signedInAs('second-user'));
    expect(res.statusCode).toBe(409);
    expect(Problem.parse(res.json()).code).toBe('ACCOUNT_CONFLICT');
  });
});

describe('closed and suspended accounts', () => {
  it('treats a deleted account as signed out, and does not create it again', async () => {
    const { db } = await freshApp();
    await db.update(users).set({ status: 'deleted' }).where(eq(users.firebaseUid, 'demo-admin'));
    expect((await account(signedInAs('demo-admin'))).statusCode).toBe(401);
    expect(await db.$count(users, eq(users.firebaseUid, 'demo-admin'))).toBe(1);
  });

  it('shows a suspended account with no permissions', async () => {
    const { db } = await freshApp();
    await db.update(users).set({ status: 'suspended' }).where(eq(users.firebaseUid, 'demo-admin'));
    const res = Account.parse((await account(signedInAs('demo-admin'))).json());
    expect(res).toMatchObject({ status: 'suspended', permissions: [] });
  });
});

describe('public routes', () => {
  it('answer without a token, and refuse a bad one', async () => {
    app = await buildTestApp();
    expect((await app.inject({ method: 'GET', url: '/v1/courses' })).statusCode).toBe(200);
    const bad = await app.inject({
      method: 'GET',
      url: '/v1/courses',
      headers: { authorization: 'Bearer expired' },
    });
    expect(bad.statusCode).toBe(401);
  });
});
