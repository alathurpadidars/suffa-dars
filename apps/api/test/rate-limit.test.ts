import { describe, expect, it } from 'vitest';
import type { SignInProvider } from '../src/core/auth';
import { loadEnv } from '../src/env';
import { buildTestApp, fakeSignIn } from './helpers';

/** A token checker that counts how often it was asked. */
function countingVerifier() {
  const inner = fakeSignIn();
  const counter = { calls: 0 };
  const verify: SignInProvider = {
    ...inner,
    verifyIdToken: async (token) => {
      counter.calls += 1;
      return inner.verifyIdToken(token);
    },
  };
  return { verify, counter };
}

describe('rate limit', () => {
  it('answers 429 problem+json after too many requests from one address', async () => {
    const app = await buildTestApp({
      env: loadEnv({ APP_ENV: 'test', RATE_LIMIT_PER_MINUTE: '3' }),
    });
    for (let i = 0; i < 3; i += 1) {
      const ok = await app.inject({ method: 'GET', url: '/v1/courses' });
      expect(ok.statusCode).toBe(200);
    }
    const res = await app.inject({ method: 'GET', url: '/v1/courses' });
    expect(res.statusCode).toBe(429);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
    expect(res.json()).toMatchObject({ status: 429, code: 'RATE_LIMITED' });
    await app.close();
  });

  it('refuses a flood before any sign-in token is checked', async () => {
    const { verify, counter } = countingVerifier();
    const app = await buildTestApp({
      env: loadEnv({ APP_ENV: 'test', RATE_LIMIT_PER_MINUTE: '2' }),
      signIn: verify,
    });
    const headers = { authorization: 'Bearer not-a-real-token' };
    const answers: number[] = [];
    for (let i = 0; i < 5; i += 1) {
      answers.push(
        (await app.inject({ method: 'GET', url: '/v1/me/account', headers })).statusCode,
      );
    }
    expect(answers).toEqual([401, 401, 429, 429, 429]);
    expect(counter.calls).toBe(2);
    await app.close();
  });

  it('counts each address on its own', async () => {
    const app = await buildTestApp({
      env: loadEnv({ APP_ENV: 'test', RATE_LIMIT_PER_MINUTE: '1' }),
    });
    const from = (remoteAddress: string) =>
      app.inject({ method: 'GET', url: '/v1/courses', remoteAddress });
    expect((await from('10.0.0.1')).statusCode).toBe(200);
    expect((await from('10.0.0.1')).statusCode).toBe(429);
    expect((await from('10.0.0.2')).statusCode).toBe(200);
    await app.close();
  });
});
