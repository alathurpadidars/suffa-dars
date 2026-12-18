import { StartPaymentResponse } from '@suffa/contracts/admissions';
import type { Course } from '@suffa/contracts/catalogue';
import { StaffPayment, StaffPaymentPage } from '@suffa/contracts/staff';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  capturedEvent,
  catalogue,
  enrol,
  razorpayWebhook,
  readyStudent,
  testRazorpay,
} from '../../../test/admissions';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
const paid = { id: '', orderId: '' };
const waiting = { id: '' };

async function startPaying(uid: string, gender: 'male' | 'female', course: Course) {
  const headers = await readyStudent(app, uid, gender);
  const enrolment = await enrol(app, headers, course);
  const res = await app.inject({
    method: 'POST',
    url: `/v1/me/enrolments/${enrolment.id}/payments`,
    headers,
  });
  return StartPaymentResponse.parse(res.json());
}

beforeAll(async () => {
  // 22 Dec 2026, so receipt numbers are in the 2026-27 year whenever the tests run.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-22T10:00:00Z'));
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  app = await buildTestApp({ db, razorpay: testRazorpay().razorpay });
  const courses = await catalogue(app);
  const man = await startPaying('paying-man', 'male', courses.men as Course);
  await razorpayWebhook(app, capturedEvent(man.razorpay.orderId, 50000), { eventId: 'evt_m' });
  Object.assign(paid, { id: man.payment.id, orderId: man.razorpay.orderId });
  waiting.id = (await startPaying('paying-woman', 'female', courses.women as Course)).payment.id;
});
afterAll(async () => {
  vi.useRealTimers();
  await app.close();
  await close();
});

const get = (uid: string | null, url: string) =>
  app.inject({ method: 'GET', url, headers: uid ? signedInAs(uid) : {} });
const paymentIds = async (uid: string, query = '') =>
  StaffPaymentPage.parse((await get(uid, `/v1/admin/payments${query}`)).json()).items.map(
    (item) => item.payment.id,
  );
const lines = (action: string) =>
  db.select().from(schema.auditLogs).where(eq(schema.auditLogs.action, action));

describe('staff payments', () => {
  it('need payment.view', async () => {
    expect((await get(null, '/v1/admin/payments')).statusCode).toBe(401);
    for (const uid of ['demo-teacher', 'demo-student-men']) {
      expect((await get(uid, '/v1/admin/payments')).statusCode).toBe(403);
      expect((await get(uid, `/v1/admin/payments/${paid.id}`)).statusCode).toBe(403);
    }
  });

  it('show women’s-track payments only to permitted staff, and log that read', async () => {
    expect(await paymentIds('demo-support')).toEqual([paid.id]);
    expect((await get('demo-support', `/v1/admin/payments/${waiting.id}`)).statusCode).toBe(404);
    expect(await lines('payment.list_viewed')).toHaveLength(0);
    expect(await paymentIds('demo-support-women')).toEqual([waiting.id, paid.id]);
    expect(await lines('payment.list_viewed')).toHaveLength(1);
    const one = await get('demo-support-women', `/v1/admin/payments/${waiting.id}`);
    expect(one.statusCode).toBe(200);
    expect(StaffPayment.parse(one.json()).student.track).toBe('women');
    const [line] = await lines('payment.viewed');
    expect(line).toMatchObject({ entityId: waiting.id, track: 'women' });
  });

  it('find by status, receipt number or Razorpay id, with the student', async () => {
    expect(await paymentIds('demo-finance', '?status=paid')).toEqual([paid.id]);
    expect(await paymentIds('demo-super-admin', '?status=pending')).toEqual([waiting.id]);
    expect(await paymentIds('demo-finance', '?q=27-00001')).toEqual([paid.id]);
    expect(await paymentIds('demo-finance', `?q=${paid.orderId}`)).toEqual([paid.id]);
    const one = StaffPayment.parse(
      (await get('demo-finance', `/v1/admin/payments/${paid.id}`)).json(),
    );
    expect(one).toMatchObject({
      student: { fullName: 'Test paying-man', track: 'men' },
      payment: { status: 'paid', amountMinor: 50000, receiptNo: 'SUFFA-2026-27-00001' },
      providerOrderId: paid.orderId,
      providerPaymentId: `pay_${paid.orderId}`,
    });
    const unknown = '01890000-0000-7000-8000-000000000000';
    expect((await get('demo-super-admin', `/v1/admin/payments/${unknown}`)).statusCode).toBe(404);
  });
});
