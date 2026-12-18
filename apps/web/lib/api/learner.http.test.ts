import { describe, expect, it } from 'vitest';
import { ApiError } from './api-error';
import { createHttpLearnerApi } from './learner.http';

// The student area on the real API (#97): only routes the API has, mapped to the
// shapes the screens use. Made-up people only (AGENTS.md rule 3).

const BASE = 'http://localhost:4000';
const CSRF = 'c'.repeat(43);
const ID = '019b2c4e-0000-7000-8000-000000000001';
const COURSE = { id: '019b2c4e-0000-7000-8000-000000000002', code: 'men', title: "Men's course" };
const PLAN = {
  id: '019b2c4e-0000-7000-8000-000000000003',
  months: 3,
  priceMinor: 50000,
  listPriceMinor: 50000,
  currency: 'INR',
};

const ACCOUNT = {
  id: ID,
  displayName: 'Firebase name',
  email: null,
  phone: '+910000000101',
  gender: 'male',
  track: 'men',
  locale: 'en',
  status: 'active',
  profileComplete: true,
  permissions: [],
};
const PROFILE = {
  fullName: 'Demo Student',
  gender: 'male',
  track: 'men',
  country: 'IN',
  state: null,
  district: null,
  place: null,
  whatsapp: null,
  consents: [],
};
const payment = (n: number, status: string, paid: boolean) => ({
  id: `019b2c4e-0000-7000-8000-00000000001${n}`,
  enrolmentId: '019b2c4e-0000-7000-8000-000000000020',
  course: COURSE,
  plan: PLAN,
  amountMinor: 50000,
  currency: 'INR',
  provider: 'razorpay',
  method: paid ? 'upi' : null,
  status,
  createdAt: '2026-12-18T02:00:00.000Z',
  paidAt: paid ? '2026-12-18T02:05:00.000Z' : null,
  receiptNo: paid ? 'SUFFA-2026-27-00001' : null,
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function fakeApi(routes: Record<string, () => Response>) {
  const seen: string[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const key = `${init?.method ?? 'GET'} ${new URL(String(input)).pathname}`;
    seen.push(key);
    const route = routes[key];
    return route ? route() : json(404, { title: 'No route', status: 404, code: 'NOT_FOUND' });
  };
  return { seen, api: createHttpLearnerApi(BASE, fetchImpl) };
}

describe('HTTP learner adapter on the admissions endpoints', () => {
  it('builds the signed-in student from the account and the sign-up form', async () => {
    const { api, seen } = fakeApi({
      'GET /v1/me/account': () => json(200, ACCOUNT),
      'GET /v1/me/profile': () => json(200, PROFILE),
    });
    expect(await api.me()).toEqual({
      id: ID,
      fullName: 'Demo Student',
      gender: 'male',
      track: 'men',
      phone: '+910000000101',
      email: null,
      whatsapp: null,
      country: 'IN',
    });
    expect(seen.sort()).toEqual(['GET /v1/me/account', 'GET /v1/me/profile']);
  });

  it('says signed out with 401', async () => {
    const { api } = fakeApi({
      'GET /v1/me/account': () => json(401, { title: 'No', status: 401, code: 'UNAUTHENTICATED' }),
      'GET /v1/me/profile': () => json(401, { title: 'No', status: 401, code: 'UNAUTHENTICATED' }),
    });
    await expect(api.me()).rejects.toMatchObject({ status: 401 });
  });

  it('says PROFILE_NOT_FOUND while the sign-up form is not saved', async () => {
    const { api } = fakeApi({
      'GET /v1/me/account': () => json(200, { ...ACCOUNT, profileComplete: false }),
      'GET /v1/me/profile': () =>
        json(404, { title: 'No profile', status: 404, code: 'PROFILE_NOT_FOUND' }),
    });
    await expect(api.me()).rejects.toMatchObject({ code: 'PROFILE_NOT_FOUND' });
  });

  it('lists a receipt for each paid payment only', async () => {
    const { api } = fakeApi({
      'GET /v1/me/payments': () =>
        json(200, { items: [payment(1, 'paid', true), payment(2, 'pending', false)] }),
    });
    expect(await api.receipts()).toEqual([
      {
        id: payment(1, 'paid', true).id,
        course: COURSE,
        amountMinor: 50000,
        currency: 'INR',
        method: 'upi',
        status: 'captured',
        capturedAt: '2026-12-18T02:05:00.000Z',
        receiptNo: 'SUFFA-2026-27-00001',
      },
    ]);
  });

  it('signs out with the CSRF token', async () => {
    const { api, seen } = fakeApi({
      'GET /v1/auth/session': () =>
        json(200, { csrfToken: CSRF, expiresAt: '2026-12-25T00:00:00.000Z' }),
      'POST /v1/auth/sign-out': () => new Response(null, { status: 204 }),
    });
    await api.signOut();
    expect(seen).toEqual(['GET /v1/auth/session', 'POST /v1/auth/sign-out']);
  });

  it('sends the sample-only steps nowhere', async () => {
    const { api, seen } = fakeApi({});
    await expect(api.apply(COURSE.id)).rejects.toBeInstanceOf(ApiError);
    await expect(api.sendCode({ channel: 'sms', phone: '+910000000101' })).rejects.toMatchObject({
      status: 501,
    });
    expect(seen).toEqual([]);
  });
});
