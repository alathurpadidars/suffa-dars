import { Account } from '@suffa/contracts/account';
import { Consent, Profile } from '@suffa/contracts/admissions';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { and, eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';
import { loadRequestUser } from '../../core/permissions';
import { trackFilter } from '../../core/track';

const { users, consents } = schema;

let app: App | undefined;
let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await app?.close();
  await close?.();
  app = undefined;
  close = undefined;
});

async function freshApp() {
  const database = await createTestDatabase();
  close = database.close;
  app = await buildTestApp({ db: database.db });
  return database.db;
}

const FORM = {
  fullName: '  Fathima Test ',
  gender: 'female',
  country: 'AE',
  state: 'Dubai',
  district: '',
  place: 'Deira',
  whatsapp: '+971500000123',
};

const NEW_PERSON = 'new-student';
const as = (uid: string) => signedInAs(uid);
const getProfile = (uid: string) =>
  (app as App).inject({ method: 'GET', url: '/v1/me/profile', headers: as(uid) });
const putProfile = (uid: string, body: Record<string, unknown>) =>
  (app as App).inject({ method: 'PUT', url: '/v1/me/profile', headers: as(uid), payload: body });
const postConsent = (uid: string, body: Record<string, unknown>) =>
  (app as App).inject({ method: 'POST', url: '/v1/me/consents', headers: as(uid), payload: body });

describe('GET and PUT /v1/me/profile', () => {
  it('answers 401 when signed out', async () => {
    await freshApp();
    expect((await (app as App).inject({ method: 'GET', url: '/v1/me/profile' })).statusCode).toBe(
      401,
    );
    const put = await (app as App).inject({ method: 'PUT', url: '/v1/me/profile', payload: FORM });
    expect(put.statusCode).toBe(401);
  });

  it('is 404 PROFILE_NOT_FOUND until the form is saved, then gives it back', async () => {
    await freshApp();
    const before = await getProfile(NEW_PERSON);
    expect(before.statusCode).toBe(404);
    expect(Problem.parse(before.json()).code).toBe('PROFILE_NOT_FOUND');

    const saved = await putProfile(NEW_PERSON, FORM);
    expect(saved.statusCode).toBe(200);
    expect(saved.headers['cache-control']).toBe('no-store');
    expect(Profile.parse(saved.json())).toEqual({
      fullName: 'Fathima Test',
      gender: 'female',
      track: 'women',
      country: 'AE',
      state: 'Dubai',
      district: null,
      place: 'Deira',
      whatsapp: '+971500000123',
      consents: [],
    });
    expect(Profile.parse((await getProfile(NEW_PERSON)).json()).fullName).toBe('Fathima Test');

    const account = await (app as App).inject({
      method: 'GET',
      url: '/v1/me/account',
      headers: as(NEW_PERSON),
    });
    expect(Account.parse(account.json())).toMatchObject({
      profileComplete: true,
      displayName: 'Fathima Test',
      track: 'women',
    });
  });

  it('can be saved again, but the gender is locked: 409 GENDER_LOCKED', async () => {
    const db = await freshApp();
    await putProfile(NEW_PERSON, FORM);
    const moved = await putProfile(NEW_PERSON, { ...FORM, country: 'IN', state: 'Kerala' });
    expect(Profile.parse(moved.json())).toMatchObject({ country: 'IN', state: 'Kerala' });

    const changed = await putProfile(NEW_PERSON, { ...FORM, gender: 'male' });
    expect(changed.statusCode).toBe(409);
    expect(Problem.parse(changed.json()).code).toBe('GENDER_LOCKED');
    const [row] = await db.select().from(users).where(eq(users.firebaseUid, NEW_PERSON));
    expect(row).toMatchObject({ gender: 'female', track: 'women', country: 'IN' });
  });

  it('answers 400 with each field’s code', async () => {
    await freshApp();
    const res = await putProfile(NEW_PERSON, {
      ...FORM,
      fullName: ' ',
      gender: 'other',
      country: 'india',
      whatsapp: '0500',
    });
    expect(res.statusCode).toBe(400);
    const codes = Object.fromEntries(
      (Problem.parse(res.json()).errors ?? []).map((error) => [error.field, error.code]),
    );
    expect(codes).toMatchObject({
      fullName: 'required',
      gender: 'invalid',
      country: 'invalid',
      whatsapp: 'invalid_phone',
    });
  });

  it('refuses a suspended account', async () => {
    const db = await freshApp();
    await db
      .update(users)
      .set({ status: 'suspended' })
      .where(eq(users.firebaseUid, 'demo-teacher'));
    const res = await putProfile('demo-teacher', { ...FORM, gender: 'male' });
    expect(res.statusCode).toBe(403);
  });
});

describe('women’s-track privacy', () => {
  it('puts a woman who signs up on the women’s track, hidden from staff without permission', async () => {
    const db = await freshApp();
    await putProfile(NEW_PERSON, FORM);
    const staffList = async (uid: string) => {
      const staff = await loadRequestUser(db, { firebaseUid: uid });
      const rows = await db
        .select({ uid: users.firebaseUid })
        .from(users)
        .where(and(eq(users.firebaseUid, NEW_PERSON), trackFilter(users.track, staff)));
      return rows.map((row) => row.uid);
    };
    expect(await staffList('demo-support')).toEqual([]);
    expect(await staffList('demo-support-women')).toEqual([NEW_PERSON]);
  });

  it('only ever returns the signed-in person’s own profile', async () => {
    await freshApp();
    await putProfile(NEW_PERSON, FORM);
    // There is no user id in the address; another person gets their own.
    const other = await getProfile('demo-student-men');
    expect(Profile.parse(other.json())).toMatchObject({ gender: 'male', track: 'men' });
  });
});

describe('POST /v1/me/consents', () => {
  it('records the privacy policy once, with its date, and shows it in the profile', async () => {
    const db = await freshApp();
    await putProfile(NEW_PERSON, FORM);
    const first = await postConsent(NEW_PERSON, {
      policy: 'privacy_policy',
      version: '2026-12-21',
    });
    expect(first.statusCode).toBe(201);
    const consent = Consent.parse(first.json());
    expect(consent).toMatchObject({ policy: 'privacy_policy', version: '2026-12-21' });

    const again = await postConsent(NEW_PERSON, {
      policy: 'privacy_policy',
      version: '2026-12-21',
    });
    expect(again.statusCode).toBe(200);
    expect(Consent.parse(again.json()).acceptedAt).toBe(consent.acceptedAt);
    const rows = await db.select().from(consents);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.ip).not.toBeNull();

    expect(Profile.parse((await getProfile(NEW_PERSON)).json()).consents).toEqual([consent]);
  });

  it('refuses a version we never published, or an unknown policy', async () => {
    await freshApp();
    const unknownVersion = await postConsent(NEW_PERSON, {
      policy: 'privacy_policy',
      version: '2020-01-01',
    });
    expect(unknownVersion.statusCode).toBe(400);
    expect(Problem.parse(unknownVersion.json()).errors).toEqual([
      { field: 'version', code: 'invalid' },
    ]);
    const unknownPolicy = await postConsent(NEW_PERSON, { policy: 'terms', version: '2026-12-21' });
    expect(unknownPolicy.statusCode).toBe(400);
  });

  it('answers 401 when signed out', async () => {
    await freshApp();
    const res = await (app as App).inject({
      method: 'POST',
      url: '/v1/me/consents',
      payload: { policy: 'privacy_policy', version: '2026-12-21' },
    });
    expect(res.statusCode).toBe(401);
  });
});
