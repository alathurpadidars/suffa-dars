import { Account } from '@suffa/contracts/account';
import { Session } from '@suffa/contracts/auth';
import { Problem } from '@suffa/contracts/problem';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buildTestApp,
  type FakeSignIn,
  fakeSignIn,
  signedInAs,
  WEBSITE,
} from '../../../test/helpers';
import type { App } from '../../app';
import { STAFF_SESSION_MS, STUDENT_SESSION_MS } from '../../core/session';

let app: App | undefined;
afterEach(async () => {
  await app?.close();
  app = undefined;
});

type Cookie = { name: string; value: string; maxAge?: number; [key: string]: unknown };

/** An app with a route that changes data, to try the CSRF check on. */
async function testApp(signIn: FakeSignIn = fakeSignIn()) {
  const built = await buildTestApp({ signIn });
  built.post('/v1/test/change', async (request) => ({ userId: request.user?.id ?? null }));
  app = built;
  return built;
}

/** Signs in on the website as a Firebase user; returns the cookies and the CSRF token. */
async function signIn(uid: string) {
  const res = await (app as App).inject({
    method: 'POST',
    url: '/v1/auth/session',
    headers: { origin: WEBSITE },
    payload: { idToken: `test-token.${uid}` },
  });
  expect(res.statusCode).toBe(200);
  const cookies = res.cookies as Cookie[];
  const jar = Object.fromEntries(cookies.map((c) => [c.name, c.value]));
  return { res, cookies, jar, session: Session.parse(res.json()) };
}

const change = (headers: Record<string, string>, cookies: Record<string, string>) =>
  (app as App).inject({ method: 'POST', url: '/v1/test/change', headers, cookies });

describe('POST /v1/auth/session', () => {
  it('sets httpOnly, Secure, SameSite=Lax cookies and returns the CSRF token', async () => {
    await testApp();
    const { cookies, jar, session } = await signIn('demo-student-men');
    for (const cookie of cookies) {
      expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/' });
    }
    expect(jar.suffa_session).toBe('test-session.demo-student-men');
    expect(jar.suffa_csrf).toBe(session.csrfToken);

    const res = await (app as App).inject({
      method: 'GET',
      url: '/v1/me/account',
      cookies: jar,
    });
    expect(res.statusCode).toBe(200);
    expect(Account.parse(res.json()).track).toBe('men');
  });

  it('gives staff a shorter session than students', async () => {
    const provider = fakeSignIn();
    await testApp(provider);
    const student = await signIn('demo-student-women');
    const staff = await signIn('demo-admin');
    expect(provider.sessionLengths.get('demo-student-women')).toBe(STUDENT_SESSION_MS);
    expect(provider.sessionLengths.get('demo-admin')).toBe(STAFF_SESSION_MS);
    const maxAge = (cookies: Cookie[]) => cookies.find((c) => c.name === 'suffa_session')?.maxAge;
    expect(maxAge(student.cookies)).toBe(STUDENT_SESSION_MS / 1000);
    expect(maxAge(staff.cookies)).toBe(STAFF_SESSION_MS / 1000);
  });

  it('refuses another site, or no Origin at all, with 403 ORIGIN_NOT_ALLOWED', async () => {
    await testApp();
    for (const headers of [{ origin: 'https://evil.example' }, {}]) {
      const res = await (app as App).inject({
        method: 'POST',
        url: '/v1/auth/session',
        headers,
        payload: { idToken: 'test-token.demo-student-men' },
      });
      expect(res.statusCode).toBe(403);
      expect(Problem.parse(res.json()).code).toBe('ORIGIN_NOT_ALLOWED');
      expect(res.cookies).toHaveLength(0);
    }
  });

  it('refuses a token that is not valid, revoked, or from an old sign-in', async () => {
    const provider = fakeSignIn({ 'old-sign-in': { authTime: new Date(Date.now() - 6 * 60_000) } });
    provider.revoked.add('demo-teacher');
    await testApp(provider);
    const attempt = (idToken: string) =>
      (app as App).inject({
        method: 'POST',
        url: '/v1/auth/session',
        headers: { origin: WEBSITE },
        payload: { idToken },
      });
    expect(Problem.parse((await attempt('not-a-token')).json()).code).toBe('UNAUTHENTICATED');
    expect((await attempt('test-token.demo-teacher')).statusCode).toBe(401);
    const old = await attempt('test-token.old-sign-in');
    expect(old.statusCode).toBe(401);
    expect(Problem.parse(old.json()).code).toBe('SIGN_IN_TOO_OLD');
    const empty = await attempt('');
    expect(empty.statusCode).toBe(400);
  });
});

describe('CSRF and Origin checks with the session cookie', () => {
  it('lets a change through with the right token from our site', async () => {
    await testApp();
    const { jar, session } = await signIn('demo-student-men');
    const res = await change({ origin: WEBSITE, 'x-csrf-token': session.csrfToken }, jar);
    expect(res.statusCode).toBe(200);
    expect(res.json().userId).not.toBeNull();
  });

  it('answers 403 CSRF_FAILED for a missing or wrong token', async () => {
    await testApp();
    const { jar, session } = await signIn('demo-student-men');
    for (const token of [undefined, 'wrong', `${session.csrfToken}x`]) {
      const headers: Record<string, string> = { origin: WEBSITE };
      if (token !== undefined) headers['x-csrf-token'] = token;
      const res = await change(headers, jar);
      expect(res.statusCode).toBe(403);
      expect(Problem.parse(res.json()).code).toBe('CSRF_FAILED');
    }
    // The token must match the cookie: a token without its cookie fails too.
    const withoutCookie = await change(
      { origin: WEBSITE, 'x-csrf-token': session.csrfToken },
      { suffa_session: jar.suffa_session as string },
    );
    expect(Problem.parse(withoutCookie.json()).code).toBe('CSRF_FAILED');
  });

  it('answers 403 ORIGIN_NOT_ALLOWED for a change from another site, even with the token', async () => {
    await testApp();
    const { jar, session } = await signIn('demo-student-men');
    const res = await change(
      { origin: 'https://evil.example', 'x-csrf-token': session.csrfToken },
      jar,
    );
    expect(res.statusCode).toBe(403);
    expect(Problem.parse(res.json()).code).toBe('ORIGIN_NOT_ALLOWED');
  });

  it('needs no CSRF token to read, or with the app’s Bearer token', async () => {
    await testApp();
    const { jar } = await signIn('demo-student-men');
    const read = await (app as App).inject({ method: 'GET', url: '/v1/me/account', cookies: jar });
    expect(read.statusCode).toBe(200);
    const bearer = await change(signedInAs('demo-student-men'), {});
    expect(bearer.statusCode).toBe(200);
    expect(bearer.json().userId).not.toBeNull();
  });
});

describe('GET /v1/auth/session', () => {
  it('answers 401 without a session cookie, even with a Bearer token', async () => {
    await testApp();
    for (const headers of [{}, signedInAs('demo-student-men')]) {
      const res = await (app as App).inject({ method: 'GET', url: '/v1/auth/session', headers });
      expect(res.statusCode).toBe(401);
    }
  });

  it('gives the same CSRF token back, or a new one when its cookie is gone', async () => {
    await testApp();
    const { jar, session } = await signIn('demo-student-men');
    const again = await (app as App).inject({
      method: 'GET',
      url: '/v1/auth/session',
      cookies: jar,
    });
    expect(Session.parse(again.json()).csrfToken).toBe(session.csrfToken);
    expect(again.headers['cache-control']).toBe('no-store');

    const lost = await (app as App).inject({
      method: 'GET',
      url: '/v1/auth/session',
      cookies: { suffa_session: jar.suffa_session as string },
    });
    const fresh = Session.parse(lost.json()).csrfToken;
    expect(fresh).not.toBe(session.csrfToken);
    expect((lost.cookies as Cookie[]).find((c) => c.name === 'suffa_csrf')?.value).toBe(fresh);
  });
});

describe('POST /v1/auth/sign-out', () => {
  it('removes the cookies and ends the session everywhere', async () => {
    const provider = fakeSignIn();
    await testApp(provider);
    const { jar } = await signIn('demo-student-women');
    const res = await (app as App).inject({
      method: 'POST',
      url: '/v1/auth/sign-out',
      headers: { origin: WEBSITE },
      cookies: jar,
    });
    expect(res.statusCode).toBe(204);
    for (const cookie of res.cookies as Cookie[]) expect(cookie.value).toBe('');
    expect(provider.revoked.has('demo-student-women')).toBe(true);

    // A copy of the old cookie no longer signs in, and is removed.
    const after = await (app as App).inject({ method: 'GET', url: '/v1/me/account', cookies: jar });
    expect(after.statusCode).toBe(401);
    expect((after.cookies as Cookie[]).map((c) => c.name).sort()).toEqual([
      'suffa_csrf',
      'suffa_session',
    ]);
    // So does the revoked person's Bearer token, e.g. in the Android app.
    const app2 = await (app as App).inject({
      method: 'GET',
      url: '/v1/me/account',
      headers: signedInAs('demo-student-women'),
    });
    expect(app2.statusCode).toBe(401);
  });

  it('refuses another site', async () => {
    await testApp();
    const { jar } = await signIn('demo-student-men');
    const res = await (app as App).inject({
      method: 'POST',
      url: '/v1/auth/sign-out',
      headers: { origin: 'https://evil.example' },
      cookies: jar,
    });
    expect(res.statusCode).toBe(403);
  });

  it('works for the app’s Bearer token, without an Origin', async () => {
    const provider = fakeSignIn();
    await testApp(provider);
    const res = await (app as App).inject({
      method: 'POST',
      url: '/v1/auth/sign-out',
      headers: signedInAs('demo-student-men'),
    });
    expect(res.statusCode).toBe(204);
    expect(provider.revoked.has('demo-student-men')).toBe(true);
  });
});
