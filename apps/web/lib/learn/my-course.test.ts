import type { Enrolment, Payment } from '@suffa/contracts/admissions';
import { describe, expect, it } from 'vitest';
import { isPaymentWaiting, lessonsOpenOn, receiptsOf } from './my-course';

const plan = {
  id: '019b2c4e-0000-7000-8000-000000000101',
  months: 6,
  priceMinor: 89900,
  listPriceMinor: 100000,
  currency: 'INR',
} as const;
const course = { id: '019b2c4e-0000-7000-8000-000000000001', code: 'men', title: "Men's course" };

const enrolment: Enrolment = {
  id: '019b2c4e-0000-7000-8000-000000000201',
  course,
  batch: { id: '019b2c4e-0000-7000-8000-000000000301', code: 'men-1448', startsOn: '2027-02-08' },
  subjects: [{ id: '019b2c4e-0000-7000-8000-000000000401', code: 'FIQH', title: 'Fiqh' }],
  plan,
  status: 'active',
  source: 'paid',
  access: 'active',
  accessUntil: '2027-08-08T00:00:00.000Z',
  createdAt: '2026-12-20T10:00:00.000Z',
  activatedAt: '2026-12-20T10:05:00.000Z',
};

function payment(id: string, status: Payment['status'], paidAt: string | null): Payment {
  const paid = status === 'paid' || status === 'refunded';
  return {
    id: `019b2c4e-0000-7000-8000-0000000005${id}`,
    enrolmentId: enrolment.id,
    course,
    plan,
    amountMinor: 89900,
    currency: 'INR',
    provider: 'razorpay',
    method: paid ? 'upi' : null,
    status,
    createdAt: '2026-12-20T10:00:00.000Z',
    paidAt: paid ? paidAt : null,
    receiptNo: paid ? `SUFFA/2026-27/0${id}` : null,
  };
}

describe('lessonsOpenOn', () => {
  it('gives the first class day while it is ahead', () => {
    expect(lessonsOpenOn(enrolment, new Date('2026-12-20T10:00:00Z'))).toBe('2027-02-08');
  });

  it('gives nothing from the first class day on', () => {
    expect(lessonsOpenOn(enrolment, new Date('2027-02-08T00:00:00Z'))).toBeNull();
    expect(lessonsOpenOn(enrolment, new Date('2027-03-01T00:00:00Z'))).toBeNull();
  });
});

describe('receiptsOf', () => {
  it('keeps paid and refunded payments, newest first, and drops pending and failed ones', () => {
    const list = receiptsOf([
      payment('01', 'paid', '2026-12-20T10:05:00.000Z'),
      payment('02', 'pending', null),
      payment('03', 'failed', null),
      payment('04', 'refunded', '2027-01-05T09:00:00.000Z'),
    ]);
    expect(list.map((item) => item.status)).toEqual(['refunded', 'paid']);
  });

  it('is empty when nothing was paid', () => {
    expect(receiptsOf([payment('02', 'pending', null)])).toEqual([]);
  });
});

describe('isPaymentWaiting', () => {
  it('is true while a payment for this enrolment is pending', () => {
    expect(isPaymentWaiting(enrolment, [payment('02', 'pending', null)])).toBe(true);
  });

  it('is false for paid or failed payments, and for another enrolment', () => {
    const other = { ...payment('05', 'pending', null), enrolmentId: course.id };
    expect(
      isPaymentWaiting(enrolment, [payment('01', 'paid', '2026-12-20T10:05:00.000Z'), other]),
    ).toBe(false);
  });
});
