import { z } from 'zod';
import { Plan } from './catalogue';
import {
  AmountMinor,
  CountryCode,
  Currency,
  FieldErrorCode,
  Gender,
  optionalText,
  PhoneE164,
  requiredOrInvalid,
  requiredText,
  Track,
  trackOf,
} from './common';
import { SubjectOption } from './curriculum';
import { PaymentMethod } from './payments';
import { CourseRef, STUDENT_NAME_MAX } from './students';

// ---------------------------------------------------------------------------
// Admissions: the student's profile, consent, enrolment and payments.
// Status: AGREED in issue #21; the API builds it in #29-#31. Words: docs/glossary.md.
//
// One shape for the website (lane 4), the Android app (lane 5) and the API
// (lane 2). Owners: users module (profile, consent), enrolments module,
// payments module. The older drafts these replace are marked @deprecated in
// learner.ts, students.ts and payments.ts; the website moves over in #40.
//
// Endpoints for the signed-in student (Firebase sign-in, decision log D-08):
//   PUT  /v1/me/profile          SaveProfileRequest -> Profile          (#29)
//   GET  /v1/me/profile          -> Profile (404 PROFILE_NOT_FOUND until saved)
//   POST /v1/me/consents         RecordConsentRequest -> Consent (201)  (#29)
//   POST /v1/me/enrolments       CreateEnrolmentRequest -> Enrolment (201) (#30)
//   GET  /v1/me/enrolments       -> ListEnrolmentsResponse              (#30)
//   POST /v1/me/enrolments/{enrolmentId}/payments -> StartPaymentResponse (201) (#31)
//   GET  /v1/me/payments         -> ListPaymentsResponse (receipts)     (#31)
//   GET  /v1/me/payments/{paymentId} -> Payment (the result page asks again
//                                every few seconds while it is "pending")
//   POST /v1/me/payments/{paymentId}/checkout CheckoutResultRequest -> Payment
//                                (Checkout's answer, checked; still "pending" until
//                                Razorpay's webhook confirms it)              (#31)
//
// Staff screens (enrol by hand #32, super admin lists #34) add their own
// requests in those issues, built from these shapes.
// ---------------------------------------------------------------------------

// ---- Profile --------------------------------------------------------------

export const PROFILE_PLACE_MAX = 80;
export const PROFILE_REGION_MAX = 60;

/**
 * The sign-up form ("Your details" in the V12 design), saved again from the
 * profile page. The phone number or email comes from sign-in, not from here.
 */
export const SaveProfileRequest = z.object({
  fullName: requiredText(STUDENT_NAME_MAX),
  /**
   * Sets the track: male -> men, female -> women. Once saved, only staff can
   * change it: a different value answers 409 GENDER_LOCKED.
   */
  gender: Gender,
  /**
   * Where the student lives now, e.g. "IN", "AE". The V12 form has no country
   * box: the client may preset it from the sign-in number's country code.
   */
  country: CountryCode,
  /** State from the form's list, e.g. "Kerala". */
  state: optionalText(PROFILE_REGION_MAX),
  /** District: a list for Kerala, typed for other states. */
  district: optionalText(PROFILE_REGION_MAX),
  /** Town or village. */
  place: optionalText(PROFILE_PLACE_MAX),
  /** WhatsApp number for class updates, or null. */
  whatsapp: PhoneE164.nullable(),
});
export type SaveProfileRequest = z.infer<typeof SaveProfileRequest>;

/** The version of a policy: the "Effective date" printed on it, e.g. "2026-12-21". */
export const PolicyVersion = z.iso.date({ error: requiredOrInvalid });

/** Policies a student agrees to. Only the privacy policy for now (ticked at sign-in). */
export const ConsentPolicy = z.enum(['privacy_policy'], { error: requiredOrInvalid });
export type ConsentPolicy = z.infer<typeof ConsentPolicy>;

/**
 * Sent once the student is signed in, with the version of the policy they
 * ticked. Sending the same version again changes nothing. A version the API
 * does not know answers 400 with errors [{ field: "version", code: "invalid" }].
 */
export const RecordConsentRequest = z.object({ policy: ConsentPolicy, version: PolicyVersion });
export type RecordConsentRequest = z.infer<typeof RecordConsentRequest>;

/** One agreement, kept as proof (DPDP Act, docs/19). */
export const Consent = z.object({
  policy: ConsentPolicy,
  version: PolicyVersion,
  acceptedAt: z.iso.datetime(),
});
export type Consent = z.infer<typeof Consent>;

export const Profile = z
  .object({
    fullName: z.string(),
    gender: Gender,
    /** Always follows gender. */
    track: Track,
    country: CountryCode,
    state: z.string().nullable(),
    district: z.string().nullable(),
    place: z.string().nullable(),
    whatsapp: PhoneE164.nullable(),
    /** The latest version agreed to, for each policy. */
    consents: z.array(Consent),
  })
  .refine((profile) => profile.track === trackOf(profile.gender), {
    error: 'track must follow gender',
    path: ['track'],
  });
export type Profile = z.infer<typeof Profile>;

// ---- Enrolment ------------------------------------------------------------

/**
 * Where the student stands in the course:
 * - pending_payment: course, package and plan chosen; first payment not confirmed yet
 * - active: in the course (paid, or enrolled by hand by staff)
 * - completed: finished the course
 * - dropped: left the course, or removed by staff
 * - suspended: stopped by staff
 */
export const EnrolmentStatus = z.enum([
  'pending_payment',
  'active',
  'completed',
  'dropped',
  'suspended',
]);
export type EnrolmentStatus = z.infer<typeof EnrolmentStatus>;

/** How the place was given: paid online, enrolled by hand after paying ADSA directly, or a free seat. */
export const EnrolmentSource = z.enum(['paid', 'manual', 'scholarship']);
export type EnrolmentSource = z.infer<typeof EnrolmentSource>;

/**
 * Whether the paid lessons are open now (glossary "Access"):
 * - active: paid up to `accessUntil`
 * - payment_due: nothing paid yet, or the paid months are over; lessons already paid for stay open
 * - ended: the course is completed, dropped or suspended
 */
export const AccessStatus = z.enum(['active', 'payment_due', 'ended']);
export type AccessStatus = z.infer<typeof AccessStatus>;

/** One intake of a course, e.g. men-1448. Lessons open on `startsOn` (1 Ramadan). */
export const BatchRef = z.object({ id: z.uuid(), code: z.string(), startsOn: z.iso.date() });
export type BatchRef = z.infer<typeof BatchRef>;

/** The package: the subjects the student chose (Fiqh, Tasawwuf or both). The fee is the same (D-04). */
export const Package = z.array(SubjectOption).min(1);
export type Package = z.infer<typeof Package>;

/**
 * A student's place in a batch of a paid course, with a package and a plan.
 * Free courses need no enrolment: signing in is enough.
 */
export const Enrolment = z.object({
  id: z.uuid(),
  course: CourseRef,
  batch: BatchRef,
  subjects: Package,
  /** The plan chosen, at the price it had then. */
  plan: Plan,
  status: EnrolmentStatus,
  source: EnrolmentSource,
  access: AccessStatus,
  /**
   * End of the paid months (UTC); null until the first payment is confirmed.
   * The months count from the batch's first class day, or from the day of
   * payment for a student who pays after classes have started (decision log D-20).
   */
  accessUntil: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  /** When the first payment was confirmed or staff enrolled the student. */
  activatedAt: z.iso.datetime().nullable(),
});
export type Enrolment = z.infer<typeof Enrolment>;

export const ListEnrolmentsResponse = z.object({ items: z.array(Enrolment) });
export type ListEnrolmentsResponse = z.infer<typeof ListEnrolmentsResponse>;

/**
 * Choose a course, a package and a plan. The API picks the batch that is taking
 * admissions and answers with status "pending_payment". The price always comes
 * from the plan in the database, never from the browser.
 */
export const CreateEnrolmentRequest = z.object({
  courseId: z.uuid({ error: requiredOrInvalid }),
  planId: z.uuid({ error: requiredOrInvalid }),
  subjectIds: z
    .array(z.uuid({ error: FieldErrorCode.invalid }), { error: requiredOrInvalid })
    .min(1, { error: FieldErrorCode.required })
    .refine((ids) => new Set(ids).size === ids.length, { error: FieldErrorCode.invalid }),
});
export type CreateEnrolmentRequest = z.infer<typeof CreateEnrolmentRequest>;

// ---- Staff: enrol by hand (#32) --------------------------------------------
//   POST /v1/admin/enrolments   EnrolByHandRequest -> Enrolment, active
//        (201 new; 200 when it activates the student's pending enrolment).
//        Needs `enrolment.manage`; women's-track students only for staff with
//        `women_track.view` (others get 404). Written to the audit log.

export const ENROL_BY_HAND_REASON_MAX = 500;

/**
 * Staff enrol a student who paid ADSA directly (bank transfer, UPI) or who is
 * given a free place, when Razorpay is not an option. The student has filled
 * in the sign-up form already.
 */
export const EnrolByHandRequest = CreateEnrolmentRequest.extend({
  /** The student (`Account.id`). */
  userId: z.uuid({ error: requiredOrInvalid }),
  /** manual: paid ADSA directly; scholarship: a free place. */
  source: z.enum(['manual', 'scholarship'], { error: requiredOrInvalid }),
  /** Why, e.g. "Paid ₹899 by UPI on 22 Dec, reference 123456". Kept in the audit log. */
  reason: requiredText(ENROL_BY_HAND_REASON_MAX),
});
export type EnrolByHandRequest = z.infer<typeof EnrolByHandRequest>;

// ---- Payment --------------------------------------------------------------

/** Who took the money: Razorpay (website), Google Play (Android app) or staff (enrol by hand). */
export const PaymentProvider = z.enum(['razorpay', 'google_play', 'manual']);
export type PaymentProvider = z.infer<typeof PaymentProvider>;

/**
 * - pending: started, not confirmed yet ("Do not pay again")
 * - paid: confirmed by the provider's verified server notification (AGENTS.md rule 5)
 * - failed: not completed; no money was taken
 * - refunded: paid, then given back
 */
export const PaymentStatus = z.enum(['pending', 'paid', 'failed', 'refunded']);
export type PaymentStatus = z.infer<typeof PaymentStatus>;

export const Payment = z
  .object({
    id: z.uuid(),
    enrolmentId: z.uuid(),
    course: CourseRef,
    /** The plan this payment is for. */
    plan: Plan,
    /** Whole paise (AGENTS.md rule 4): 89900 is ₹899. */
    amountMinor: AmountMinor,
    currency: Currency,
    provider: PaymentProvider,
    /** UPI, card …, once the provider says; null before that and for Google Play. */
    method: PaymentMethod.nullable(),
    status: PaymentStatus,
    createdAt: z.iso.datetime(),
    paidAt: z.iso.datetime().nullable(),
    /** Receipt number, sequential per financial year; only once paid. */
    receiptNo: z.string().nullable(),
  })
  .refine(
    (payment) =>
      (payment.status === 'paid' || payment.status === 'refunded') ===
      (payment.paidAt !== null && payment.receiptNo !== null),
    { error: 'paidAt and receiptNo are set exactly when the payment was paid', path: ['status'] },
  );
export type Payment = z.infer<typeof Payment>;

export const ListPaymentsResponse = z.object({ items: z.array(Payment) });
export type ListPaymentsResponse = z.infer<typeof ListPaymentsResponse>;

/**
 * Pay for an enrolment on the website. The request has no body: the API takes
 * the amount from the enrolment's plan. The website opens Razorpay Checkout
 * with `razorpay`, then shows the result from GET /v1/me/payments/{id}.
 */
export const StartPaymentResponse = z.object({
  payment: Payment,
  razorpay: z.object({
    /** Razorpay's public key id (not the secret). */
    keyId: z.string(),
    orderId: z.string(),
    amountMinor: AmountMinor,
    currency: Currency,
  }),
});
export type StartPaymentResponse = z.infer<typeof StartPaymentResponse>;

/**
 * What Razorpay Checkout hands the website after the student pays. The API
 * checks the signature (400 CHECKOUT_SIGNATURE_BAD when it does not match) and
 * answers the payment, which stays "pending" until Razorpay's own server
 * notification confirms it (AGENTS.md rule 5). Show "Do not pay again" meanwhile.
 */
export const CheckoutResultRequest = z.object({
  razorpayOrderId: z.string().min(1).max(64),
  razorpayPaymentId: z.string().min(1).max(64),
  razorpaySignature: z.string().min(1).max(128),
});
export type CheckoutResultRequest = z.infer<typeof CheckoutResultRequest>;

// ---- Errors ---------------------------------------------------------------

export const AdmissionsProblemCode = {
  /** 404: GET /v1/me/profile before the form is saved. */
  profileNotFound: 'PROFILE_NOT_FOUND',
  /** 409: the student tried to change their gender. */
  genderLocked: 'GENDER_LOCKED',
  /** 409: enrol before the profile is saved or the privacy policy accepted. */
  profileRequired: 'PROFILE_REQUIRED',
  consentRequired: 'CONSENT_REQUIRED',
  /** 400 with errors [{ field: "courseId", code: "wrong_track" }]. */
  wrongTrack: 'WRONG_TRACK',
  /** 409: the student already has a place in this course. */
  alreadyEnrolled: 'ALREADY_ENROLLED',
  /** 409: no batch of this course is taking admissions now. */
  admissionsClosed: 'ADMISSIONS_CLOSED',
  /** 409: a free course (Tahseen, Qasas) needs no enrolment: it opens for everyone signed in. */
  freeCourse: 'FREE_COURSE',
  /** 409: nothing to pay for this enrolment now. */
  paymentNotDue: 'PAYMENT_NOT_DUE',
  enrolmentNotFound: 'ENROLMENT_NOT_FOUND',
  paymentNotFound: 'PAYMENT_NOT_FOUND',
  /** 409: the enrolment's plan is no longer offered (its price changed): choose a plan again. */
  planRetired: 'PLAN_RETIRED',
  /** 400: Checkout's signature does not match this payment. */
  checkoutSignatureBad: 'CHECKOUT_SIGNATURE_BAD',
  /** 503: online payment is not set up on this server (no Razorpay keys). */
  paymentsNotSetUp: 'PAYMENTS_NOT_SET_UP',
  /** 502: Razorpay did not answer; nothing was charged. Try again. */
  paymentProviderFailed: 'PAYMENT_PROVIDER_FAILED',
} as const;
