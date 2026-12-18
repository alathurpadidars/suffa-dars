// pnpm check:admissions: the whole admission, end to end, against the API on
// this laptop, in about a minute. One ✓ or ✗ line per step, in plain words.
//
// It signs up a new made-up student, "Check student NNNN" (+91 000003 NNNN,
// check.student.NNNN@suffa.test), in both ways a student signs in (phone in
// the app, email code on the website), fills in the form, accepts the privacy
// policy, enrols in the Women's course, starts a Razorpay TEST payment,
// confirms it as `pnpm pay:confirm` does, finds the emails in Mailpit and checks
// the staff lists as the demo staff from `pnpm db:seed`. Each run makes a new
// check student, so it is safe to run many times on the shared database.
//
// Development only: it refuses to run unless APP_ENV is development, the
// sign-in emulator is set and the database is the dev server's. It never talks
// to Razorpay itself, and never to a real Firebase project.
import { randomInt } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Account } from '@suffa/contracts/account';
import {
  Consent,
  Enrolment,
  ListEnrolmentsResponse,
  Payment,
  Profile,
  StartPaymentResponse,
} from '@suffa/contracts/admissions';
import { CSRF_HEADER, EmailCodeSent, EmailCodeSignIn, Session } from '@suffa/contracts/auth';
import { Course } from '@suffa/contracts/catalogue';
import { Problem } from '@suffa/contracts/problem';
import { AuditPage, StaffEnrolmentPage, StaffPaymentPage, UserPage } from '@suffa/contracts/staff';
import { assertDevDatabase, createDatabase, type Database, DEMO_USERS } from '@suffa/db';
import { z } from 'zod';
import { type Env, loadEnv } from '../env';
import { capturedWebhook, findWaitingOrder } from '../modules/payments';
import { POLICY_VERSIONS } from '../modules/users/policies';
import { type Emulator, emulatorFromEnv, signInWithCustomToken, signInWithPhone } from './emulator';

/** A demo staff member's made-up phone number, from the seed (packages/db demo-users). */
function demoPhone(firebaseUid: string): string {
  const user = DEMO_USERS.find((candidate) => candidate.firebaseUid === firebaseUid);
  if (!user) throw new Error(`No demo user ${firebaseUid} in the seed`);
  return user.phone;
}

const envFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

/** A step that did not pass, with what to do about it. */
class Failed extends Error {}
/** A step that cannot run on this laptop yet, and why. */
class Skipped extends Error {}

const results = { passed: 0, failed: 0, skipped: 0 };

const Readiness = z.object({ checks: z.array(z.object({ name: z.string(), ok: z.boolean() })) });

/** Runs one step and prints its line. Returns false when the next steps cannot run. */
async function step(name: string, run: () => Promise<string | undefined>): Promise<boolean> {
  try {
    const note = await run();
    console.log(`✓ ${name}${note ? `: ${note}` : ''}`);
    results.passed += 1;
    return true;
  } catch (err) {
    if (err instanceof Skipped) {
      console.log(`○ ${name}: skipped, ${err.message}`);
      results.skipped += 1;
      return true;
    }
    const message = err instanceof Error ? err.message : String(err);
    console.log(`✗ ${name}\n    ${message}`);
    results.failed += 1;
    return false;
  }
}

function expect(ok: unknown, problem: string): asserts ok {
  if (!ok) throw new Failed(problem);
}

type Reply = { status: number; json: unknown; cookies: string[] };

/** The answer's body as the contract says, or a ✗ that quotes the API's problem. */
function read<T>(reply: Reply, statuses: number[], schema: z.ZodType<T>, what: string): T {
  if (!statuses.includes(reply.status)) {
    const problem = Problem.safeParse(reply.json);
    const why = problem.success
      ? `${problem.data.code}: ${problem.data.detail ?? problem.data.title}`
      : JSON.stringify(reply.json);
    throw new Failed(`${what} answered ${reply.status} (${why}).`);
  }
  const parsed = schema.safeParse(reply.json);
  expect(parsed.success, `${what} answered in an unexpected shape.`);
  return (parsed as { data: T }).data;
}

/** A small client for the laptop's API: Bearer token (the app) or cookies + CSRF (the website). */
function apiClient(base: string, origin: string) {
  async function call(
    method: string,
    path: string,
    { body, headers = {} }: { body?: unknown; headers?: Record<string, string> } = {},
  ): Promise<Reply> {
    let res: Response;
    try {
      res = await fetch(`${base}${path}`, {
        method,
        headers: {
          origin,
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new Failed(`The API is not answering at ${base}. Start it with pnpm dev.`);
    }
    const text = await res.text();
    return {
      status: res.status,
      json: text ? (JSON.parse(text) as unknown) : null,
      cookies: res.headers.getSetCookie(),
    };
  }

  type Client = { send: (method: string, path: string, body?: unknown) => Promise<Reply> };

  /** Signed in with an ID token, as the Android app is. */
  const bearer = (idToken: string): Client => ({
    send: (method, path, body) =>
      call(method, path, { body, headers: { authorization: `Bearer ${idToken}` } }),
  });

  /** Signed in with the session cookie, as the website is. */
  async function website(idToken: string): Promise<Client> {
    const started = await call('POST', '/v1/auth/session', { body: { idToken } });
    const { csrfToken } = read(
      started,
      [200],
      Session,
      `Starting the website session (is ${origin} in CORS_ORIGINS?)`,
    );
    const cookie = started.cookies.map((line) => line.split(';')[0]).join('; ');
    return {
      send: (method, path, body) =>
        call(method, path, {
          body,
          headers: { cookie, ...(method === 'GET' ? {} : { [CSRF_HEADER]: csrfToken }) },
        }),
    };
  }

  return { call, bearer, website };
}

/** Mailpit's address: the dev server from SMTP_URL, on Mailpit's web port 8025. */
function mailpitUrl(smtpUrl: string | undefined): string | null {
  if (!smtpUrl) return null;
  return `http://${new URL(smtpUrl).hostname}:8025`;
}

/** Waits up to 15 seconds for an email to the address whose subject matches. */
async function waitForEmail(mailpit: string, to: string, subject: RegExp): Promise<string> {
  for (let tries = 0; tries < 15; tries += 1) {
    let res: Response;
    try {
      res = await fetch(`${mailpit}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`);
    } catch {
      throw new Failed(`Mailpit is not answering at ${mailpit}. Run pnpm services:check.`);
    }
    const found = ((await res.json()) as { messages?: { Subject: string }[] }).messages?.find(
      (message) => subject.test(message.Subject),
    );
    if (found) return found.Subject;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Failed(
    `No email to ${to} in Mailpit after 15 seconds. Look at the API log for "email".`,
  );
}

async function staffToken(emulator: Emulator, phone: string, who: string) {
  try {
    return await signInWithPhone(emulator, phone);
  } catch (err) {
    throw new Failed(`Could not sign in as the ${who}: ${(err as Error).message}`);
  }
}

async function main() {
  const started = Date.now();
  let env: Env;
  let emulator: Emulator;
  let database: Database | undefined;

  const ready = await step(
    'Settings in .env (development, sign-in emulator, dev database)',
    async () => {
      env = loadEnv();
      expect(env.APP_ENV === 'development', 'Runs only on a laptop: set APP_ENV=development.');
      emulator = emulatorFromEnv();
      assertDevDatabase(env.DATABASE_URL);
      database = createDatabase(env.DATABASE_URL as string, { applicationName: 'suffa-check' });
      return undefined;
    },
  );
  if (!ready) return;
  // biome-ignore lint/style/noNonNullAssertion: set by the first step
  env = env!;
  // biome-ignore lint/style/noNonNullAssertion: set by the first step
  emulator = emulator!;

  const host = env.HOST === '0.0.0.0' ? '127.0.0.1' : env.HOST;
  const base = `http://${host}:${env.PORT}`;
  const origin = env.CORS_ORIGINS[0] ?? 'http://localhost:3000';
  const api = apiClient(base, origin);
  const mailpit = mailpitUrl(env.SMTP_URL);

  const n = String(randomInt(10_000)).padStart(4, '0');
  const name = `Check student ${n}`;
  const phone = `+91000003${n}`;
  const email = `check.student.${n}@suffa.test`;
  const search = `/v1/admin/users?q=${encodeURIComponent(name)}&limit=100`;

  type Client = ReturnType<typeof api.bearer>;
  let web: Client | undefined;
  let admin: Client | undefined;
  const seen: {
    phoneUserId?: string;
    userId?: string;
    code?: string;
    enrolmentId?: string;
    paymentId?: string;
    receiptNo?: string;
  } = {};
  const signedIn = () => {
    expect(web, 'Not signed in.');
    return web;
  };

  const steps: [string, () => Promise<string | undefined>][] = [
    [
      'The API is running and ready',
      async () => {
        const res = await api.call('GET', '/readyz');
        const ready = Readiness.safeParse(res.json);
        expect(ready.success, `${base}/readyz answered ${res.status}. Is it the SUFFA API?`);
        // The admission needs the database and email, not file storage.
        const down = ready.data.checks.filter((check) => !check.ok).map((check) => check.name);
        const needed = down.filter((name) => name !== 'storage');
        expect(
          needed.length === 0,
          `Not ready: ${needed.join(', ')}. Run pnpm services:check, it says what to fix.`,
        );
        return down.length ? `${base} (storage is down, not needed here)` : base;
      },
    ],
    [
      `Phone sign-in, as in the app (${phone})`,
      async () => {
        const app = api.bearer(await signInWithPhone(emulator, phone));
        const account = read(
          await app.send('GET', '/v1/me/account'),
          [200],
          Account,
          'The account',
        );
        read(
          await app.send('PUT', '/v1/me/profile', {
            fullName: `${name} (phone)`,
            gender: 'male',
            country: 'IN',
            state: null,
            district: null,
            place: null,
            whatsapp: null,
          }),
          [200],
          Profile,
          'Saving the sign-up form',
        );
        seen.phoneUserId = account.id;
        return undefined;
      },
    ],
    [
      `Sign-in code email in Mailpit (${email})`,
      async () => {
        expect(mailpit, 'SMTP_URL is not in .env, so no email can be sent.');
        const sent = await api.call('POST', '/v1/auth/email-codes', { body: { email } });
        read(sent, [202], EmailCodeSent, 'Sending the code');
        const subject = await waitForEmail(mailpit, email, /\d{6}/);
        seen.code = /(\d{6})/.exec(subject)?.[1];
        return undefined;
      },
    ],
    [
      'Email sign-in and website session',
      async () => {
        const checked = await api.call('POST', '/v1/auth/email-codes/check', {
          body: { email, code: seen.code },
        });
        const { customToken } = read(checked, [200], EmailCodeSignIn, 'Checking the code');
        web = await api.website(await signInWithCustomToken(emulator, customToken));
        const account = read(
          await web.send('GET', '/v1/me/account'),
          [200],
          Account,
          'The account (with the session cookie)',
        );
        expect(account.email === email, 'The account does not have the checked email address.');
        seen.userId = account.id;
        return undefined;
      },
    ],
    [
      `Sign-up form (${name}, women's track)`,
      async () => {
        read(
          await signedIn().send('PUT', '/v1/me/profile', {
            fullName: name,
            gender: 'female',
            country: 'IN',
            state: 'Kerala',
            district: 'Malappuram',
            place: 'Check place',
            whatsapp: null,
          }),
          [200],
          Profile,
          'Saving the sign-up form',
        );
        return undefined;
      },
    ],
    [
      'Privacy policy accepted',
      async () => {
        const version = POLICY_VERSIONS.privacy_policy.at(-1);
        const res = await signedIn().send('POST', '/v1/me/consents', {
          policy: 'privacy_policy',
          version,
        });
        read(res, [200, 201], Consent, 'Accepting the privacy policy');
        return `version ${version}`;
      },
    ],
    [
      "Enrolled in the Women's course, 3-month plan",
      async () => {
        const course = read(
          await api.call('GET', '/v1/courses/women'),
          [200],
          Course,
          "The Women's course (run pnpm db:seed if it is missing)",
        );
        const plan = course.plans.find((p) => p.months === 3);
        expect(plan, "The Women's course has no 3-month plan on sale: run pnpm db:seed.");
        const place = read(
          await signedIn().send('POST', '/v1/me/enrolments', {
            courseId: course.id,
            planId: plan.id,
            subjectIds: course.subjects.map((subject) => subject.id),
          }),
          [201],
          Enrolment,
          'Enrolling',
        );
        expect(place.status === 'pending_payment', `The place is ${place.status}.`);
        seen.enrolmentId = place.id;
        return undefined;
      },
    ],
    [
      'Payment started in Razorpay (test mode)',
      async () => {
        if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_WEBHOOK_SECRET) {
          throw new Skipped(
            'the Razorpay test keys are not in .env (apps/api/src/modules/payments/README.md)',
          );
        }
        const started = read(
          await signedIn().send('POST', `/v1/me/enrolments/${seen.enrolmentId}/payments`),
          [200, 201],
          StartPaymentResponse,
          'Starting the payment (check the Razorpay TEST keys in .env)',
        );
        seen.paymentId = started.payment.id;
        return started.razorpay.orderId;
      },
    ],
    [
      'Payment confirmed, as pnpm pay:confirm does',
      async () => {
        const { paymentId } = seen;
        if (!paymentId || !env.RAZORPAY_WEBHOOK_SECRET) throw new Skipped('no payment was started');
        expect(database, 'No database.');
        const order = await findWaitingOrder(database.db, paymentId);
        if ('problem' in order) throw new Failed(`Cannot confirm it: ${order.problem}`);
        const { body, headers } = capturedWebhook(order, env.RAZORPAY_WEBHOOK_SECRET);
        const res = await fetch(`${base}/v1/payments/razorpay/webhook`, {
          method: 'POST',
          headers,
          body,
        });
        expect(res.status === 204, `The API refused the webhook (${res.status}).`);
        const payment = read(
          await signedIn().send('GET', `/v1/me/payments/${paymentId}`),
          [200],
          Payment,
          'The payment',
        );
        expect(payment.status === 'paid', `The payment is ${payment.status}, not paid.`);
        const mine = read(
          await signedIn().send('GET', '/v1/me/enrolments'),
          [200],
          ListEnrolmentsResponse,
          'My enrolments',
        );
        const place = mine.items.find((item) => item.id === seen.enrolmentId);
        expect(place?.status === 'active', `The place is ${place?.status}, not active.`);
        seen.receiptNo = payment.receiptNo ?? undefined;
        return `receipt ${payment.receiptNo}`;
      },
    ],
    [
      'Receipt email in Mailpit',
      async () => {
        const { receiptNo } = seen;
        if (!receiptNo || !mailpit) throw new Skipped('nothing was paid');
        await waitForEmail(mailpit, email, new RegExp(receiptNo));
        return undefined;
      },
    ],
    [
      'Staff: the super admin finds the student, the place and the payment',
      async () => {
        admin = api.bearer(
          await staffToken(emulator, demoPhone('demo-super-admin'), 'demo super admin'),
        );
        const users = read(
          await admin.send('GET', search),
          [200],
          UserPage,
          'The users list (run pnpm db:seed: it adds the demo staff)',
        );
        const ids = users.items.map((user) => user.id);
        expect(
          ids.includes(seen.userId ?? '') && ids.includes(seen.phoneUserId ?? ''),
          'The users list does not show both check students.',
        );
        const places = read(
          await admin.send('GET', `/v1/admin/enrolments?userId=${seen.userId}`),
          [200],
          StaffEnrolmentPage,
          'The enrolments list',
        );
        expect(
          places.items.some((row) => row.enrolment.id === seen.enrolmentId),
          'The enrolments list does not show the place.',
        );
        if (seen.receiptNo) {
          const paid = read(
            await admin.send('GET', `/v1/admin/payments?userId=${seen.userId}`),
            [200],
            StaffPaymentPage,
            'The payments list',
          );
          expect(
            paid.items.some((row) => row.payment.receiptNo === seen.receiptNo),
            'The payments list does not show the paid payment.',
          );
        }
        return undefined;
      },
    ],
    [
      "Staff: the women's track is hidden from staff without permission",
      async () => {
        const support = api.bearer(
          await staffToken(emulator, demoPhone('demo-support'), 'demo support'),
        );
        const users = read(await support.send('GET', search), [200], UserPage, 'The users list');
        const ids = users.items.map((user) => user.id);
        expect(
          !ids.includes(seen.userId ?? ''),
          "PRIVACY PROBLEM: demo support (no women_track.view) can see a women's-track student. Tell the project lead.",
        );
        expect(
          ids.includes(seen.phoneUserId ?? ''),
          "Demo support cannot see the men's-track check student.",
        );
        return undefined;
      },
    ],
    [
      'Staff: the audit log shows the read of her details',
      async () => {
        expect(admin, 'The super admin is not signed in.');
        const audit = read(
          await admin.send('GET', '/v1/admin/audit?action=user.list_viewed&limit=100'),
          [200],
          AuditPage,
          'The audit log',
        );
        const line = audit.items.find((entry) => {
          const userIds = entry.meta.userIds;
          return Array.isArray(userIds) && userIds.includes(seen.userId);
        });
        expect(line, "No audit line for the super admin reading the women's-track student.");
        return undefined;
      },
    ],
  ];

  try {
    for (const [title, run] of steps) {
      if (!(await step(title, run))) break;
    }
  } finally {
    await database?.close();
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  if (results.failed) {
    console.log(`\n✗ The admission does not work yet: fix the ✗ line above, then run it again.`);
    process.exitCode = 1;
  } else {
    console.log(
      results.skipped
        ? `\n✓ Every step that could run works: ${results.passed} passed, ${results.skipped} skipped (the ○ lines say why), in ${seconds} s.`
        : `\n✓ The admission works: ${results.passed} steps passed in ${seconds} s.`,
    );
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
