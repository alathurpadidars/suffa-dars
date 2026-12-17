import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import {
  CreateEnrolmentRequest,
  Enrolment,
  Payment,
  Profile,
  RecordConsentRequest,
  SaveProfileRequest,
} from './admissions';
import { fieldErrorsFromIssues } from './problem';

// Made-up ids and people: never real data (AGENTS.md rule 3).
const ID = (n: number) => `0190f3c2-7a1b-7c3d-8e4f-${String(n).padStart(12, '0')}`;
const AT = '2026-12-23T10:30:00Z';

function errorsOf(schema: z.ZodType, input: unknown) {
  const result = schema.safeParse(input);
  return result.success ? [] : fieldErrorsFromIssues(result.error.issues);
}

describe('SaveProfileRequest', () => {
  const form = {
    fullName: 'Test Student',
    gender: 'male',
    country: 'AE',
    state: 'Kerala',
    district: 'Malappuram',
    place: 'Test place',
    whatsapp: '+971500000001',
  };

  it('accepts the sign-up form', () => {
    expect(errorsOf(SaveProfileRequest, form)).toEqual([]);
  });

  it('trims text and turns an empty box into null', () => {
    const saved = SaveProfileRequest.parse({ ...form, fullName: '  Test  ', place: '   ' });
    expect(saved.fullName).toBe('Test');
    expect(saved.place).toBeNull();
  });

  it('needs a name and a gender', () => {
    expect(errorsOf(SaveProfileRequest, { ...form, fullName: ' ', gender: undefined })).toEqual([
      { field: 'fullName', code: 'required' },
      { field: 'gender', code: 'required' },
    ]);
  });

  it('rejects wrong values', () => {
    const wrong = {
      ...form,
      fullName: 'x'.repeat(121),
      gender: 'other',
      country: 'India',
      district: 'x'.repeat(61),
      whatsapp: '0500000001',
    };
    expect(errorsOf(SaveProfileRequest, wrong)).toEqual([
      { field: 'fullName', code: 'too_long' },
      { field: 'gender', code: 'invalid' },
      { field: 'country', code: 'invalid' },
      { field: 'district', code: 'too_long' },
      { field: 'whatsapp', code: 'invalid_phone' },
    ]);
  });
});

describe('RecordConsentRequest', () => {
  it('accepts the privacy policy with its effective date', () => {
    expect(
      errorsOf(RecordConsentRequest, { policy: 'privacy_policy', version: '2026-12-21' }),
    ).toEqual([]);
  });

  it('rejects an unknown policy and a version that is not a date', () => {
    expect(errorsOf(RecordConsentRequest, { policy: 'cookies', version: '21-12-2026' })).toEqual([
      { field: 'policy', code: 'invalid' },
      { field: 'version', code: 'invalid' },
    ]);
  });
});

describe('Profile', () => {
  const profile = {
    fullName: 'Test Student',
    gender: 'female',
    track: 'women',
    country: 'IN',
    state: 'Kerala',
    district: null,
    place: null,
    whatsapp: null,
    consents: [{ policy: 'privacy_policy', version: '2026-12-21', acceptedAt: AT }],
  };

  it('accepts a saved profile', () => {
    expect(Profile.safeParse(profile).success).toBe(true);
  });

  it('rejects a track that does not follow gender', () => {
    expect(Profile.safeParse({ ...profile, track: 'men' }).success).toBe(false);
  });
});

describe('CreateEnrolmentRequest', () => {
  const choice = { courseId: ID(1), planId: ID(2), subjectIds: [ID(3), ID(4)] };

  it('accepts a course, a plan and one or both subjects', () => {
    expect(errorsOf(CreateEnrolmentRequest, choice)).toEqual([]);
    expect(errorsOf(CreateEnrolmentRequest, { ...choice, subjectIds: [ID(3)] })).toEqual([]);
  });

  it('needs at least one subject, each only once', () => {
    expect(errorsOf(CreateEnrolmentRequest, { ...choice, subjectIds: [] })).toEqual([
      { field: 'subjectIds', code: 'required' },
    ]);
    expect(errorsOf(CreateEnrolmentRequest, { ...choice, subjectIds: [ID(3), ID(3)] })).toEqual([
      { field: 'subjectIds', code: 'invalid' },
    ]);
  });

  it('rejects ids that are missing or not ids', () => {
    expect(
      errorsOf(CreateEnrolmentRequest, { ...choice, courseId: 'men', planId: undefined }),
    ).toEqual([
      { field: 'courseId', code: 'invalid' },
      { field: 'planId', code: 'required' },
    ]);
  });
});

const plan = {
  id: ID(2),
  months: 6,
  priceMinor: 89900,
  listPriceMinor: 100000,
  currency: 'INR',
};
const course = { id: ID(1), code: 'men', title: "Men's course" };

describe('Enrolment', () => {
  const enrolment = {
    id: ID(10),
    course,
    batch: { id: ID(11), code: 'men-1448', startsOn: '2027-02-08' },
    subjects: [{ id: ID(3), code: 'FIQH', title: 'Fiqh' }],
    plan,
    status: 'pending_payment',
    source: 'paid',
    access: 'payment_due',
    accessUntil: null,
    createdAt: AT,
    activatedAt: null,
  };

  it('accepts a new enrolment waiting for payment', () => {
    expect(Enrolment.safeParse(enrolment).success).toBe(true);
  });

  it('accepts an active enrolment with its access date', () => {
    const active = { ...enrolment, status: 'active', access: 'active', accessUntil: AT };
    expect(Enrolment.safeParse({ ...active, activatedAt: AT }).success).toBe(true);
  });

  it('rejects wrong values', () => {
    for (const wrong of [
      { status: 'paid' },
      { access: 'open' },
      { source: 'free' },
      { subjects: [] },
      { accessUntil: '23 Dec 2026' },
      { plan: { ...plan, priceMinor: 899.5 } },
    ]) {
      expect(Enrolment.safeParse({ ...enrolment, ...wrong }).success, JSON.stringify(wrong)).toBe(
        false,
      );
    }
  });
});

describe('Payment', () => {
  const pending = {
    id: ID(20),
    enrolmentId: ID(10),
    course,
    plan,
    amountMinor: 89900,
    currency: 'INR',
    provider: 'razorpay',
    method: null,
    status: 'pending',
    createdAt: AT,
    paidAt: null,
    receiptNo: null,
  };
  const paid = { ...pending, status: 'paid', method: 'upi', paidAt: AT, receiptNo: '2026-27/0001' };

  it('accepts a pending and a paid payment', () => {
    expect(Payment.safeParse(pending).success).toBe(true);
    expect(Payment.safeParse(paid).success).toBe(true);
  });

  it('keeps money in whole paise', () => {
    expect(Payment.safeParse({ ...pending, amountMinor: 899.5 }).success).toBe(false);
    expect(Payment.safeParse({ ...pending, amountMinor: -100 }).success).toBe(false);
    expect(Payment.safeParse({ ...pending, currency: 'AED' }).success).toBe(false);
  });

  it('has a receipt exactly when it was paid', () => {
    expect(Payment.safeParse({ ...paid, receiptNo: null }).success).toBe(false);
    expect(Payment.safeParse({ ...pending, paidAt: AT, receiptNo: 'x' }).success).toBe(false);
    expect(Payment.safeParse({ ...paid, status: 'failed' }).success).toBe(false);
    expect(Payment.safeParse({ ...paid, status: 'refunded' }).success).toBe(true);
  });

  it('rejects an unknown status or provider', () => {
    expect(Payment.safeParse({ ...pending, status: 'captured' }).success).toBe(false);
    expect(Payment.safeParse({ ...pending, provider: 'paypal' }).success).toBe(false);
  });
});
