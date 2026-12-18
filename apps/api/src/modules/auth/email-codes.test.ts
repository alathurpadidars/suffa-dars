import { EmailCodeSent, EmailCodeSignIn } from '@suffa/contracts/auth';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { buildTestApp } from '../../../test/helpers';
import type { App } from '../../app';
import { createMemoryEmailProvider, type EmailProvider } from '../../providers/email';

const { emailCodes } = schema;

let app: App | undefined;
let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await app?.close();
  await close?.();
  app = undefined;
  close = undefined;
});

const ADDRESS = 'student@example.test';

async function freshApp(email: EmailProvider = createMemoryEmailProvider()) {
  const database = await createTestDatabase();
  close = database.close;
  app = await buildTestApp({ db: database.db, email });
  return { db: database.db, email };
}

const send = (body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  (app as App).inject({ method: 'POST', url: '/v1/auth/email-codes', payload: body, headers });
const check = (body: Record<string, unknown>) =>
  (app as App).inject({ method: 'POST', url: '/v1/auth/email-codes/check', payload: body });

/** The code in the last email the memory provider kept. */
function lastCode(email: ReturnType<typeof createMemoryEmailProvider>): string {
  const code = /\b([0-9]{6})\b/.exec(email.sent.at(-1)?.text ?? '')?.[1];
  if (!code) throw new Error('No code in the email');
  return code;
}

const wrongCode = (code: string) => (code === '000000' ? '111111' : '000000');

describe('POST /v1/auth/email-codes', () => {
  it('emails a 6-digit code that works once for a Firebase custom token', async () => {
    const memory = createMemoryEmailProvider();
    await freshApp(memory);
    const res = await send({ email: ADDRESS }, { 'accept-language': 'en' });
    expect(res.statusCode).toBe(202);
    const { expiresAt } = EmailCodeSent.parse(res.json());
    expect(new Date(expiresAt).getTime() - Date.now()).toBeGreaterThan(9 * 60_000);

    const sent = memory.sent.at(-1);
    const code = lastCode(memory);
    expect(sent).toMatchObject({ to: ADDRESS, category: 'otp' });
    expect(sent?.subject).toBe(`Your SUFFA sign-in code: ${code}`);
    expect(sent?.html).toContain(code);

    const ok = await check({ email: ADDRESS, code });
    expect(ok.statusCode).toBe(200);
    expect(ok.headers['cache-control']).toBe('no-store');
    expect(EmailCodeSignIn.parse(ok.json()).customToken).toBe(`test-custom-token.${ADDRESS}`);

    const again = await check({ email: ADDRESS, code });
    expect(again.statusCode).toBe(400);
    expect(Problem.parse(again.json()).code).toBe('EMAIL_CODE_EXPIRED');
  });

  it('treats an address the same whatever its capitals', async () => {
    const memory = createMemoryEmailProvider();
    await freshApp(memory);
    await send({ email: '  Student@Example.TEST ' });
    expect(memory.sent.at(-1)?.to).toBe(ADDRESS);
    const ok = await check({ email: 'STUDENT@example.test', code: lastCode(memory) });
    expect(EmailCodeSignIn.parse(ok.json()).customToken).toBe(`test-custom-token.${ADDRESS}`);
  });

  it('refuses a sixth code to the same address within the hour', async () => {
    await freshApp();
    for (let i = 0; i < 5; i += 1) expect((await send({ email: ADDRESS })).statusCode).toBe(202);
    const res = await send({ email: ADDRESS });
    expect(res.statusCode).toBe(429);
    expect(Problem.parse(res.json()).code).toBe('EMAIL_CODE_TOO_MANY_SENT');
    expect((await send({ email: 'other@example.test' })).statusCode).toBe(202);
  });

  it('answers 400 for an address that is not one', async () => {
    await freshApp();
    const res = await send({ email: 'not-an-address' });
    expect(res.statusCode).toBe(400);
    expect(Problem.parse(res.json()).errors).toEqual([{ field: 'email', code: 'invalid_email' }]);
  });

  it('answers 503 EMAIL_NOT_SENT when the email can’t be sent', async () => {
    await freshApp({
      send: async () => {
        throw new Error('SMTP is down');
      },
      ping: async () => {},
    });
    const res = await send({ email: ADDRESS });
    expect(res.statusCode).toBe(503);
    expect(Problem.parse(res.json()).code).toBe('EMAIL_NOT_SENT');
  });
});

describe('POST /v1/auth/email-codes/check', () => {
  it('answers 400 EMAIL_CODE_WRONG, then 429 after five wrong tries, even for the right code', async () => {
    const memory = createMemoryEmailProvider();
    await freshApp(memory);
    await send({ email: ADDRESS });
    const code = lastCode(memory);
    for (let i = 1; i <= 4; i += 1) {
      const res = await check({ email: ADDRESS, code: wrongCode(code) });
      expect(Problem.parse(res.json()).code).toBe('EMAIL_CODE_WRONG');
    }
    const fifth = await check({ email: ADDRESS, code: wrongCode(code) });
    expect(fifth.statusCode).toBe(429);
    expect(Problem.parse(fifth.json()).code).toBe('EMAIL_CODE_TOO_MANY_TRIES');
    const right = await check({ email: ADDRESS, code });
    expect(Problem.parse(right.json()).code).toBe('EMAIL_CODE_TOO_MANY_TRIES');
  });

  it('answers 400 EMAIL_CODE_EXPIRED after ten minutes', async () => {
    const memory = createMemoryEmailProvider();
    const { db } = await freshApp(memory);
    await send({ email: ADDRESS });
    await db.update(emailCodes).set({ expiresAt: new Date(Date.now() - 1000) });
    const res = await check({ email: ADDRESS, code: lastCode(memory) });
    expect(res.statusCode).toBe(400);
    expect(Problem.parse(res.json()).code).toBe('EMAIL_CODE_EXPIRED');
  });

  it('accepts only the newest code', async () => {
    const memory = createMemoryEmailProvider();
    await freshApp(memory);
    await send({ email: ADDRESS });
    const first = lastCode(memory);
    await send({ email: ADDRESS });
    const second = lastCode(memory);
    if (first !== second) {
      const old = await check({ email: ADDRESS, code: first });
      expect(Problem.parse(old.json()).code).toBe('EMAIL_CODE_WRONG');
    }
    expect((await check({ email: ADDRESS, code: second })).statusCode).toBe(200);
  });

  it('answers 400 EMAIL_CODE_EXPIRED when no code was sent, and checks the code’s shape', async () => {
    await freshApp();
    const none = await check({ email: ADDRESS, code: '123456' });
    expect(Problem.parse(none.json()).code).toBe('EMAIL_CODE_EXPIRED');
    for (const code of ['12345', '1234567', 'abcdef']) {
      const res = await check({ email: ADDRESS, code });
      expect(res.statusCode).toBe(400);
      expect(Problem.parse(res.json()).errors).toEqual([{ field: 'code', code: 'invalid' }]);
    }
  });

  it('never stores the code itself', async () => {
    const memory = createMemoryEmailProvider();
    const { db } = await freshApp(memory);
    await send({ email: ADDRESS });
    const [row] = await db.select().from(emailCodes);
    expect(row?.codeHash).not.toContain(lastCode(memory));
    expect(row?.email).toBe(ADDRESS);
  });
});
