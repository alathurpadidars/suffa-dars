import { describe, expect, it } from 'vitest';
import { withQuery } from './session';
import { createHttpStaffApi } from './staff.http';

const BASE = 'http://localhost:4000';
const USER_ID = '019b2c4e-0000-7000-8000-a00000000001';
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

describe('HTTP staff adapter', () => {
  it('asks for a filtered page of users and reads the contract shape', async () => {
    let seen = '';
    const api = createHttpStaffApi(BASE, async (input) => {
      seen = String(input);
      return json(200, { items: [], nextCursor: null });
    });
    expect(await api.users({ q: 'sample', track: 'women' })).toEqual({
      items: [],
      nextCursor: null,
    });
    expect(seen).toBe(`${BASE}/v1/admin/users?q=sample&track=women`);
  });

  it("passes the API refusal on, e.g. a women's-track student for staff without permission", async () => {
    const api = createHttpStaffApi(BASE, async () =>
      json(404, { title: 'Not found', status: 404, code: 'USER_NOT_FOUND' }),
    );
    await expect(api.user(USER_ID)).rejects.toMatchObject({ status: 404, code: 'USER_NOT_FOUND' });
  });

  it('sends the CSRF token when enrolling by hand', async () => {
    const seen: { path: string; csrf: string | null }[] = [];
    const api = createHttpStaffApi(BASE, async (input, init) => {
      const path = new URL(String(input)).pathname;
      seen.push({ path, csrf: new Headers(init?.headers).get('x-csrf-token') });
      if (path === '/v1/auth/session') {
        return json(200, { csrfToken: 'c'.repeat(43), expiresAt: '2026-12-25T00:00:00.000Z' });
      }
      return json(400, { title: 'Bad', status: 400, code: 'VALIDATION_FAILED' });
    });
    await expect(
      api.enrolByHand({
        userId: USER_ID,
        courseId: USER_ID,
        planId: USER_ID,
        subjectIds: [USER_ID],
        source: 'manual',
        reason: 'Paid by bank transfer',
      }),
    ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(seen).toEqual([
      { path: '/v1/auth/session', csrf: null },
      { path: '/v1/admin/enrolments', csrf: 'c'.repeat(43) },
    ]);
  });
});

describe('withQuery', () => {
  it('leaves out empty values', () => {
    expect(withQuery('/v1/admin/payments', { status: 'paid', q: '', cursor: undefined })).toBe(
      '/v1/admin/payments?status=paid',
    );
    expect(withQuery('/v1/admin/audit', {})).toBe('/v1/admin/audit');
  });
});
