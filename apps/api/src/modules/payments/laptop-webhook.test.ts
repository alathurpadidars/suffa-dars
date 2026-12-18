import { StartPaymentResponse } from '@suffa/contracts/admissions';
import type { Course } from '@suffa/contracts/catalogue';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  catalogue,
  enrol,
  RAZORPAY_TEST,
  readyStudent,
  testRazorpay,
} from '../../../test/admissions';
import { buildTestApp } from '../../../test/helpers';
import type { App } from '../../app';
import { capturedWebhook, findWaitingOrder, newestWaitingOrders } from './laptop-webhook';

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;

beforeEach(async () => {
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  app = await buildTestApp({ db, razorpay: testRazorpay().razorpay });
});
afterEach(async () => {
  await app.close();
  await close();
});

/** A men's student who opened Razorpay Checkout for a 3-month plan. */
async function startedPayment() {
  const men = (await catalogue(app)).men as Course;
  const headers = await readyStudent(app, 'laptop-payer', 'male');
  const enrolment = await enrol(app, headers, men, 3);
  const res = await app.inject({
    method: 'POST',
    url: `/v1/me/enrolments/${enrolment.id}/payments`,
    headers,
  });
  return StartPaymentResponse.parse(res.json()).payment;
}

const send = (webhook: ReturnType<typeof capturedWebhook>) =>
  app.inject({
    method: 'POST',
    url: '/v1/payments/razorpay/webhook',
    headers: webhook.headers,
    payload: webhook.body,
  });

describe('pnpm pay:confirm (laptop webhook)', () => {
  it('lists the waiting payment, and its signed message makes it paid like Razorpay’s', async () => {
    const payment = await startedPayment();
    expect((await newestWaitingOrders(db)).map((o) => o.id)).toEqual([payment.id]);

    const order = await findWaitingOrder(db, payment.id);
    if ('problem' in order) throw new Error(order.problem);
    expect(order.amountMinor).toBe(50000);
    expect((await send(capturedWebhook(order, RAZORPAY_TEST.webhookSecret))).statusCode).toBe(204);

    expect(await findWaitingOrder(db, payment.id)).toEqual({ problem: 'It is already paid.' });
    expect(await newestWaitingOrders(db)).toEqual([]);
  });

  it('is refused by the API when signed with another secret', async () => {
    const payment = await startedPayment();
    const order = await findWaitingOrder(db, payment.id);
    if ('problem' in order) throw new Error(order.problem);
    expect((await send(capturedWebhook(order, 'not-the-secret'))).statusCode).toBe(400);
    expect('problem' in (await findWaitingOrder(db, payment.id))).toBe(false);
  });

  it('explains an unknown payment in plain words', async () => {
    expect(await findWaitingOrder(db, '019b2c4e-0000-7000-8000-000000000000')).toEqual({
      problem: 'No payment has the id 019b2c4e-0000-7000-8000-000000000000.',
    });
    expect(await findWaitingOrder(db, 'not-an-id')).toEqual({
      problem: 'No payment has the id not-an-id.',
    });
  });
});
