import {
  type Enrolment,
  ListEnrolmentsResponse,
  Payment,
  StartPaymentResponse,
} from '@suffa/contracts/admissions';
import type { Course } from '@suffa/contracts/catalogue';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  capturedEvent,
  catalogue,
  enrol,
  RAZORPAY_TEST,
  razorpayWebhook,
  readyStudent,
  sign,
  testRazorpay,
} from '../../../test/admissions';
import { buildTestApp } from '../../../test/helpers';
import type { App } from '../../app';
import { financialYear, receiptNumber } from './receipts';

const { auditLogs, paymentEvents, payments, plans } = schema;

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
let rzp: ReturnType<typeof testRazorpay>;
let men: Course;

beforeEach(async () => {
  // 22 Dec 2026, before classes start on 8 Feb 2027 (the seed's batch).
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-22T10:00:00Z'));
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  rzp = testRazorpay();
  app = await buildTestApp({ db, razorpay: rzp.razorpay });
  men = (await catalogue(app)).men as Course;
});
afterEach(async () => {
  vi.useRealTimers();
  await app.close();
  await close();
});

/** A ready men's student with a pending 3-month enrolment, and their first payment. */
async function studentWithOrder(uid = 'payer') {
  const headers = await readyStudent(app, uid, 'male');
  const enrolment = await enrol(app, headers, men, 3);
  const res = await app.inject({
    method: 'POST',
    url: `/v1/me/enrolments/${enrolment.id}/payments`,
    headers,
  });
  expect(res.statusCode).toBe(201);
  return { headers, enrolment, started: StartPaymentResponse.parse(res.json()) };
}

async function myEnrolment(headers: Record<string, string>): Promise<Enrolment> {
  const res = await app.inject({ method: 'GET', url: '/v1/me/enrolments', headers });
  return ListEnrolmentsResponse.parse(res.json()).items[0] as Enrolment;
}

async function myPayment(headers: Record<string, string>, id: string): Promise<Payment> {
  const res = await app.inject({ method: 'GET', url: `/v1/me/payments/${id}`, headers });
  expect(res.statusCode).toBe(200);
  return Payment.parse(res.json());
}

describe('starting a payment', () => {
  it('makes one Razorpay order at the plan’s price, in paise', async () => {
    const { headers, enrolment, started } = await studentWithOrder();
    const price = men.plans.find((p) => p.months === 3)?.priceMinor;
    expect(price).toBe(50000);
    expect(started.payment).toMatchObject({
      status: 'pending',
      amountMinor: 50000,
      receiptNo: null,
    });
    expect(started.razorpay).toEqual({
      keyId: RAZORPAY_TEST.keyId,
      orderId: 'order_test_1',
      amountMinor: 50000,
      currency: 'INR',
    });
    expect(rzp.requests).toHaveLength(1);
    expect(rzp.requests[0]?.body).toMatchObject({
      amount: 50000,
      currency: 'INR',
      receipt: started.payment.id,
    });
    expect(rzp.requests[0]?.authorization).toBe(
      `Basic ${Buffer.from(`${RAZORPAY_TEST.keyId}:${RAZORPAY_TEST.keySecret}`).toString('base64')}`,
    );

    // Opening Checkout again hands back the same order: never two orders.
    const again = await app.inject({
      method: 'POST',
      url: `/v1/me/enrolments/${enrolment.id}/payments`,
      headers,
    });
    expect(again.statusCode).toBe(200);
    expect(StartPaymentResponse.parse(again.json()).razorpay.orderId).toBe('order_test_1');
    expect(rzp.requests).toHaveLength(1);
    const list = await app.inject({ method: 'GET', url: '/v1/me/payments', headers });
    expect(list.json().items).toHaveLength(1);
    expect((await myPayment(headers, started.payment.id)).status).toBe('pending');
  });

  it('refuses the signed-out, other people’s enrolments and payments, and retired plans', async () => {
    const { enrolment, started } = await studentWithOrder();
    const url = `/v1/me/enrolments/${enrolment.id}/payments`;
    expect((await app.inject({ method: 'POST', url })).statusCode).toBe(401);
    const other = await readyStudent(app, 'someone-else', 'male');
    const theirs = await app.inject({ method: 'POST', url, headers: other });
    expect(theirs.statusCode).toBe(404);
    expect(Problem.parse(theirs.json()).code).toBe('ENROLMENT_NOT_FOUND');
    const peek = await app.inject({
      method: 'GET',
      url: `/v1/me/payments/${started.payment.id}`,
      headers: other,
    });
    expect(Problem.parse(peek.json()).code).toBe('PAYMENT_NOT_FOUND');

    const mine = await enrol(app, other, men, 6);
    await db.update(plans).set({ status: 'retired' }).where(eq(plans.id, mine.plan.id));
    const retired = await app.inject({
      method: 'POST',
      url: `/v1/me/enrolments/${mine.id}/payments`,
      headers: other,
    });
    expect(retired.statusCode).toBe(409);
    expect(Problem.parse(retired.json()).code).toBe('PLAN_RETIRED');
  });

  it('leaves nothing behind when Razorpay fails, and answers 503 without keys', async () => {
    const headers = await readyStudent(app, 'unlucky', 'male');
    const enrolment = await enrol(app, headers, men);
    const url = `/v1/me/enrolments/${enrolment.id}/payments`;
    rzp.state.failing = true;
    const failed = await app.inject({ method: 'POST', url, headers });
    expect(failed.statusCode).toBe(502);
    expect(Problem.parse(failed.json()).code).toBe('PAYMENT_PROVIDER_FAILED');
    expect(await db.$count(payments)).toBe(0);

    const noKeys = await buildTestApp({ db });
    const off = await noKeys.inject({ method: 'POST', url, headers });
    expect(off.statusCode).toBe(503);
    expect(Problem.parse(off.json()).code).toBe('PAYMENTS_NOT_SET_UP');
    const hook = await razorpayWebhook(noKeys, capturedEvent('order_x', 1), { eventId: 'evt_0' });
    expect(hook.statusCode).toBe(503);
    await noKeys.close();
  });
});

describe('confirming a payment', () => {
  it('checks Checkout’s signature, but only the webhook makes it paid', async () => {
    const { headers, started } = await studentWithOrder();
    const url = `/v1/me/payments/${started.payment.id}/checkout`;
    const answer = {
      razorpayOrderId: started.razorpay.orderId,
      razorpayPaymentId: 'pay_1',
      razorpaySignature: sign(RAZORPAY_TEST.keySecret, `${started.razorpay.orderId}|pay_1`),
    };
    const good = await app.inject({ method: 'POST', url, headers, payload: answer });
    expect(good.statusCode).toBe(200);
    expect(Payment.parse(good.json()).status).toBe('pending');
    expect((await myEnrolment(headers)).status).toBe('pending_payment');
    const forged = await app.inject({
      method: 'POST',
      url,
      headers,
      payload: { ...answer, razorpaySignature: sign('guess', `${answer.razorpayOrderId}|pay_1`) },
    });
    expect(forged.statusCode).toBe(400);
    expect(Problem.parse(forged.json()).code).toBe('CHECKOUT_SIGNATURE_BAD');
  });

  it('a good webhook marks it paid, gives a receipt number and opens the course (D-20)', async () => {
    const { headers, enrolment, started } = await studentWithOrder();
    const event = capturedEvent(started.razorpay.orderId, 50000);
    expect((await razorpayWebhook(app, event, { eventId: 'evt_1' })).statusCode).toBe(204);

    const paid = await myPayment(headers, started.payment.id);
    expect(paid).toMatchObject({ status: 'paid', method: 'upi', receiptNo: 'SUFFA-2026-27-00001' });
    expect(paid.paidAt).toBe('2026-12-22T10:00:00.000Z');
    const active = await myEnrolment(headers);
    expect(active).toMatchObject({ id: enrolment.id, status: 'active', source: 'paid' });
    // Three months from the first class day, 8 Feb 2027 (midnight in India).
    expect(active.accessUntil).toBe('2027-05-07T18:30:00.000Z');

    // Razorpay also sends order.paid for the same payment: nothing changes.
    const orderPaid = capturedEvent(started.razorpay.orderId, 50000, 'order.paid');
    expect((await razorpayWebhook(app, orderPaid, { eventId: 'evt_2' })).statusCode).toBe(204);
    expect((await myPayment(headers, started.payment.id)).receiptNo).toBe('SUFFA-2026-27-00001');
    expect((await myEnrolment(headers)).accessUntil).toBe(active.accessUntil);

    const payAgain = await app.inject({
      method: 'POST',
      url: `/v1/me/enrolments/${enrolment.id}/payments`,
      headers,
    });
    expect(Problem.parse(payAgain.json()).code).toBe('PAYMENT_NOT_DUE');
  });

  it('refuses a bad or missing signature and changes nothing', async () => {
    const { headers, started } = await studentWithOrder();
    const event = capturedEvent(started.razorpay.orderId, 50000);
    const forged = await razorpayWebhook(app, event, { eventId: 'evt_1', secret: 'guess' });
    expect(forged.statusCode).toBe(400);
    expect(Problem.parse(forged.json()).code).toBe('WEBHOOK_SIGNATURE_BAD');
    const unsigned = await razorpayWebhook(app, event, { eventId: 'evt_1', signature: null });
    expect(unsigned.statusCode).toBe(400);
    expect((await myPayment(headers, started.payment.id)).status).toBe('pending');
    expect((await myEnrolment(headers)).status).toBe('pending_payment');
    expect(await db.$count(paymentEvents)).toBe(0);
  });

  it('acts on the same event once, however often it comes', async () => {
    const { headers, started } = await studentWithOrder();
    const event = capturedEvent(started.razorpay.orderId, 50000);
    for (let i = 0; i < 3; i++) {
      expect((await razorpayWebhook(app, event, { eventId: 'evt_same' })).statusCode).toBe(204);
    }
    expect(await db.$count(paymentEvents)).toBe(1);
    expect((await myPayment(headers, started.payment.id)).receiptNo).toBe('SUFFA-2026-27-00001');
    // The next payment gets the next number: none was used up by the repeats.
    const second = await studentWithOrder('second-payer');
    const next = capturedEvent(second.started.razorpay.orderId, 50000);
    await razorpayWebhook(app, next, { eventId: 'evt_next' });
    expect((await myPayment(second.headers, second.started.payment.id)).receiptNo).toBe(
      'SUFFA-2026-27-00002',
    );
  });

  it('never accepts an amount that differs from the order', async () => {
    const { headers, started } = await studentWithOrder();
    const short = capturedEvent(started.razorpay.orderId, 100);
    expect((await razorpayWebhook(app, short, { eventId: 'evt_short' })).statusCode).toBe(204);
    expect((await myPayment(headers, started.payment.id)).status).toBe('pending');
    expect((await myEnrolment(headers)).status).toBe('pending_payment');
    const [audit] = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, 'payment.amount_mismatch'));
    expect(audit?.meta).toMatchObject({ expectedMinor: 50000, receivedMinor: 100 });
  });
});

describe('receipt numbers', () => {
  it('run per Indian financial year, April to March in India’s time', () => {
    expect(financialYear(new Date('2027-03-31T18:29:59Z'))).toBe('2026-27');
    expect(financialYear(new Date('2027-03-31T18:30:00Z'))).toBe('2027-28');
    expect(financialYear(new Date('2099-12-31T00:00:00Z'))).toBe('2099-00');
    expect(receiptNumber('2026-27', 12)).toBe('SUFFA-2026-27-00012');
  });
});
