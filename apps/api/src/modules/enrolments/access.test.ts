import { describe, expect, it } from 'vitest';
import { accessOf, accessUntilAfterPayment, addMonths, startOfIndianDay } from './access';

const FIRST_DAY = '2027-02-08';

describe('accessUntilAfterPayment (decision log D-20)', () => {
  it('counts the months from the first class day for a student who pays before it', () => {
    const until = accessUntilAfterPayment({
      batchStartsOn: FIRST_DAY,
      paidAt: new Date('2026-12-23T10:00:00Z'),
      months: 3,
      currentAccessUntil: null,
    });
    expect(until.toISOString()).toBe('2027-05-07T18:30:00.000Z'); // 8 May, midnight in India
  });

  it('counts from the payment for a student who pays after classes started', () => {
    const paidAt = new Date('2027-03-15T09:00:00Z');
    const until = accessUntilAfterPayment({
      batchStartsOn: FIRST_DAY,
      paidAt,
      months: 6,
      currentAccessUntil: null,
    });
    expect(until.toISOString()).toBe('2027-09-15T09:00:00.000Z');
  });

  it('continues a renewal from the end of the paid months, so no day is lost', () => {
    const until = accessUntilAfterPayment({
      batchStartsOn: FIRST_DAY,
      paidAt: new Date('2027-04-30T00:00:00Z'),
      months: 12,
      currentAccessUntil: new Date('2027-05-07T18:30:00Z'),
    });
    expect(until.toISOString()).toBe('2028-05-07T18:30:00.000Z');
  });

  it('keeps month ends inside the month', () => {
    expect(addMonths(new Date('2027-01-31T12:00:00Z'), 1).toISOString()).toBe(
      '2027-02-28T12:00:00.000Z',
    );
    expect(startOfIndianDay('2027-02-08').toISOString()).toBe('2027-02-07T18:30:00.000Z');
  });
});

describe('accessOf', () => {
  const now = new Date('2027-03-01T00:00:00Z');
  it('is active only while paid up', () => {
    expect(accessOf('active', new Date('2027-05-01T00:00:00Z'), now)).toBe('active');
    expect(accessOf('active', new Date('2027-02-01T00:00:00Z'), now)).toBe('payment_due');
    expect(accessOf('pending_payment', null, now)).toBe('payment_due');
  });
  it('has ended for a completed, dropped or suspended place', () => {
    for (const status of ['completed', 'dropped', 'suspended'] as const) {
      expect(accessOf(status, new Date('2027-05-01T00:00:00Z'), now)).toBe('ended');
    }
  });
});
