import type { Payment } from '@suffa/contracts/admissions';
import type { Plan } from '@suffa/contracts/catalogue';
import { describe, expect, it } from 'vitest';
import { NETWORK_ERROR } from '../api/api-error';
import { applyProblem, paymentOutcome, planSaving } from './apply';
import { checkoutResultOf } from './razorpay';

const plan = (priceMinor: number, listPriceMinor: number): Plan => ({
  id: '0193f0a0-0000-7000-8000-000000000001',
  months: 3,
  priceMinor,
  listPriceMinor,
  currency: 'INR',
});

describe('planSaving', () => {
  it('is the list price minus the price, in paise', () => {
    expect(planSaving(plan(89900, 100000))).toBe(10100);
  });

  it('is null when there is no saving', () => {
    expect(planSaving(plan(89900, 89900))).toBeNull();
  });
});

describe('paymentOutcome', () => {
  it('follows the status from the API, never anything the browser saw', () => {
    const base = { status: 'pending' } as Payment;
    expect(paymentOutcome(base)).toBe('pending');
    expect(paymentOutcome({ ...base, status: 'paid' })).toBe('paid');
    expect(paymentOutcome({ ...base, status: 'failed' })).toBe('failed');
  });
});

describe('applyProblem', () => {
  it('turns API problem codes into the screen messages', () => {
    expect(applyProblem('CONSENT_REQUIRED')).toBe('needsDetails');
    expect(applyProblem('PROFILE_REQUIRED')).toBe('needsDetails');
    expect(applyProblem('WRONG_TRACK')).toBe('wrongTrack');
    expect(applyProblem('ADMISSIONS_CLOSED')).toBe('admissionsClosed');
    expect(applyProblem('PAYMENT_NOT_DUE')).toBe('nothingDue');
    expect(applyProblem('PLAN_RETIRED')).toBe('planRetired');
    expect(applyProblem('PAYMENTS_NOT_SET_UP')).toBe('paymentsNotSetUp');
    expect(applyProblem(NETWORK_ERROR)).toBe('offline');
  });

  it('says "failed" for anything else', () => {
    expect(applyProblem('SOMETHING_NEW')).toBe('failed');
    expect(applyProblem(undefined)).toBe('failed');
  });
});

describe('checkoutResultOf', () => {
  it("renames Checkout's answer for the API", () => {
    expect(
      checkoutResultOf({
        razorpay_order_id: 'order_1',
        razorpay_payment_id: 'pay_1',
        razorpay_signature: 'sig',
      }),
    ).toEqual({ razorpayOrderId: 'order_1', razorpayPaymentId: 'pay_1', razorpaySignature: 'sig' });
  });
});
