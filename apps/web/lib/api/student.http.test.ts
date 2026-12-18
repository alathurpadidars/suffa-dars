import { describe, expect, it } from 'vitest';
import { createHttpStudentApi } from './student.http';

const BASE = 'http://localhost:4000';
const TOKEN_A = 'a'.repeat(43);
const TOKEN_B = 'b'.repeat(43);
const SESSION = (csrfToken: string) => ({ csrfToken, expiresAt: '2026-12-25T00:00:00.000Z' });
const CONSENT = {
  policy: 'privacy_policy',
  version: '2026-12-21',
  acceptedAt: '2026-12-18T02:00:00.000Z',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

type Seen = { method: string; path: string; csrf: string | null };

/** A tiny stand-in for the API: it accepts only the CSRF token `valid`. */
function fakeApi(valid: () => string) {
  const seen: Seen[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    const entry = {
      method: init?.method ?? 'GET',
      path: url.pathname,
      csrf: headers.get('x-csrf-token'),
    };
    seen.push(entry);
    if (entry.path === '/v1/auth/session') return json(200, SESSION(valid()));
    if (entry.path === '/v1/me/profile') {
      return json(404, { title: 'No profile', status: 404, code: 'PROFILE_NOT_FOUND' });
    }
    if (entry.csrf !== valid()) {
      return json(403, { title: 'CSRF', status: 403, code: 'CSRF_FAILED' });
    }
    if (entry.path === '/v1/auth/sign-out') return new Response(null, { status: 204 });
    return json(201, CONSENT);
  };
  return { seen, fetchImpl };
}

const ACCEPT = { policy: 'privacy_policy', version: '2026-12-21' } as const;

describe('HTTP student adapter', () => {
  it('keeps the CSRF token from sign-in and sends it with every change', async () => {
    const { seen, fetchImpl } = fakeApi(() => TOKEN_A);
    const api = createHttpStudentApi(BASE, fetchImpl);
    await api.startSession('firebase-id-token');
    expect((await api.acceptPolicy(ACCEPT)).version).toBe('2026-12-21');
    expect(seen.at(-1)).toEqual({ method: 'POST', path: '/v1/me/consents', csrf: TOKEN_A });
  });

  it('after a page reload, asks the API for the token before the first change', async () => {
    const { seen, fetchImpl } = fakeApi(() => TOKEN_A);
    const api = createHttpStudentApi(BASE, fetchImpl);
    await api.acceptPolicy(ACCEPT);
    expect(seen.map((s) => `${s.method} ${s.path}`)).toEqual([
      'GET /v1/auth/session',
      'POST /v1/me/consents',
    ]);
  });

  it('tries a change once more when the token was replaced', async () => {
    let valid = TOKEN_A;
    const { seen, fetchImpl } = fakeApi(() => valid);
    const api = createHttpStudentApi(BASE, fetchImpl);
    await api.startSession('firebase-id-token');
    valid = TOKEN_B;
    await api.acceptPolicy(ACCEPT);
    expect(seen.at(-1)?.csrf).toBe(TOKEN_B);
  });

  it('gives null for a profile that was never saved', async () => {
    const { fetchImpl } = fakeApi(() => TOKEN_A);
    expect(await createHttpStudentApi(BASE, fetchImpl).profile()).toBeNull();
  });

  it('signs out with the token and forgets it', async () => {
    const { seen, fetchImpl } = fakeApi(() => TOKEN_A);
    const api = createHttpStudentApi(BASE, fetchImpl);
    await api.startSession('firebase-id-token');
    await api.signOut();
    expect(seen.at(-1)).toEqual({ method: 'POST', path: '/v1/auth/sign-out', csrf: TOKEN_A });
  });
});
