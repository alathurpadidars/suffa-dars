import { Account } from '@suffa/contracts/account';
import { StartPaymentResponse } from '@suffa/contracts/admissions';
import type { Course } from '@suffa/contracts/catalogue';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  capturedEvent,
  catalogue,
  enrol,
  enrolRequest,
  razorpayWebhook,
  readyStudent,
  testRazorpay,
} from '../../../test/admissions';
import { buildTestApp, fakeSignIn, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';
import { createMemoryEmailProvider } from '../../providers/email';
import { formatDate, formatMoney } from './format';

const { emailDeliveries } = schema;

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
let email: ReturnType<typeof createMemoryEmailProvider>;
let men: Course;

/** Made-up people who signed in with an email address; `by-phone` has none. */
const withEmail = (uid: string) => ({ email: `${uid}@example.test`, emailVerified: true });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-22T10:00:00Z'));
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  email = createMemoryEmailProvider();
  app = await buildTestApp({
    db,
    email,
    razorpay: testRazorpay().razorpay,
    signIn: fakeSignIn({ payer: withEmail('payer'), 'by-hand': withEmail('by-hand') }),
  });
  men = (await catalogue(app)).men as Course;
});
afterEach(async () => {
  vi.useRealTimers();
  await app.close();
  await close();
});

async function pay(uid: string) {
  const headers = await readyStudent(app, uid, 'male');
  const enrolment = await enrol(app, headers, men, 3);
  const res = await app.inject({
    method: 'POST',
    url: `/v1/me/enrolments/${enrolment.id}/payments`,
    headers,
  });
  const { razorpay } = StartPaymentResponse.parse(res.json());
  const event = capturedEvent(razorpay.orderId, 50000);
  await razorpayWebhook(app, event, { eventId: `evt_${uid}` });
  await app.events.idle();
  return { event, orderId: razorpay.orderId };
}

describe('receipt and welcome emails', () => {
  it('sends a receipt and a welcome email once the webhook confirms the first payment', async () => {
    await pay('payer');
    expect(email.sent.map((sent) => [sent.category, sent.to])).toEqual([
      ['receipt', 'payer@example.test'],
      ['welcome', 'payer@example.test'],
    ]);
    const [receipt, welcome] = email.sent;
    expect(receipt?.subject).toBe('SUFFA receipt SUFFA-2026-27-00001');
    // New accounts read Malayalam (the default language), so dates are in Malayalam.
    expect(receipt?.text.split('\n\n').slice(0, 4)).toEqual([
      'Dear Test payer,',
      'We have received your payment. Thank you.',
      '₹500',
      `Receipt SUFFA-2026-27-00001 · Men's course, 3-month plan · paid on ${formatDate('2026-12-22', 'ml')}`,
    ]);
    expect(receipt?.html).toContain('₹500');
    expect(welcome?.text).toContain(`The first class day is ${formatDate('2027-02-08', 'ml')}.`);
    // Paid for 3 months from 8 Feb: the last paid day is 7 May.
    expect(welcome?.text).toContain(`Your paid months end on ${formatDate('2027-05-07', 'ml')}.`);
    expect(receipt?.idempotencyKey).toMatch(/^receipt:/);
  });

  it('sends each email once, however often Razorpay repeats itself', async () => {
    const { event, orderId } = await pay('payer');
    await razorpayWebhook(app, event, { eventId: 'evt_payer' });
    await razorpayWebhook(app, capturedEvent(orderId, 50000, 'order.paid'), { eventId: 'evt_2' });
    await app.events.idle();
    expect(email.sent).toHaveLength(2);
    // Even if the event itself came twice, the delivery table stops a second email.
    const [delivery] = await db.select().from(emailDeliveries);
    app.events.emit('payment.confirmed', {
      paymentId: delivery?.kind === 'receipt' ? delivery.entityId : '',
      userId: delivery?.userId ?? '',
      enrolmentId: '',
      activated: false,
    });
    await app.events.idle();
    expect(email.sent).toHaveLength(2);
  });

  it('sends only a welcome email when staff enrol by hand', async () => {
    const headers = await readyStudent(app, 'by-hand', 'male');
    const account = await app.inject({ method: 'GET', url: '/v1/me/account', headers });
    const res = await app.inject({
      method: 'POST',
      url: '/v1/admin/enrolments',
      headers: signedInAs('demo-finance'),
      payload: {
        ...enrolRequest(men, 6),
        userId: Account.parse(account.json()).id,
        source: 'manual',
        reason: 'Paid by UPI to the office',
      },
    });
    expect(res.statusCode).toBe(201);
    await app.events.idle();
    expect(email.sent.map((sent) => sent.category)).toEqual(['welcome']);
    expect(email.sent[0]?.text).toContain(`end on ${formatDate('2027-08-07', 'ml')}.`);
  });

  it('sends nothing to a student without an email address, and notes why', async () => {
    await pay('by-phone');
    expect(email.sent).toHaveLength(0);
    const rows = await db
      .select()
      .from(emailDeliveries)
      .where(eq(emailDeliveries.status, 'no_address'));
    expect(rows.map((row) => row.kind).sort()).toEqual(['receipt', 'welcome']);
  });

  it('marks an email that could not be sent as failed, and never sends it twice', async () => {
    email.send = async () => {
      throw new Error('Mailpit is down');
    };
    await pay('payer');
    const rows = await db.select().from(emailDeliveries);
    expect(rows.map((row) => row.status)).toEqual(['failed']);
  });
});

describe('money and dates in emails', () => {
  it('shows paise as rupees without floats, and class days in India’s calendar', () => {
    expect(formatMoney(50000, 'en')).toBe('₹500');
    expect(formatMoney(89950, 'en')).toBe('₹899.50');
    expect(formatMoney(16990000, 'en')).toBe('₹1,69,900');
    expect(formatMoney(5, 'en')).toBe('₹0.05');
    expect(formatDate('2027-02-08', 'en')).toBe('8 February 2027');
    expect(formatDate('2027-02-08', 'ml')).toContain('2027');
  });
});
