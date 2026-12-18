import type { Account } from '@suffa/contracts/account';
import type {
  CheckoutResultRequest,
  Consent,
  CreateEnrolmentRequest,
  Enrolment,
  Payment,
  Profile,
  RecordConsentRequest,
  SaveProfileRequest,
  StartPaymentResponse,
} from '@suffa/contracts/admissions';
import type {
  CheckEmailCodeRequest,
  EmailCodeSent,
  EmailCodeSignIn,
  SendEmailCodeRequest,
  Session,
} from '@suffa/contracts/auth';
import { apiBaseUrl } from './mode';
import { createHttpStudentApi } from './student.http';

/**
 * The admission steps for a student on the website: sign in, profile, privacy
 * policy, enrolment and payment (@suffa/contracts/admissions, auth, account).
 * Screens #36, #37 and #38 use only this interface.
 *
 * It always calls the SUFFA API, also in `next dev`: run the API on your laptop
 * (`pnpm dev`). There is no sample-data version, so what you try is what students
 * get. Every method throws ApiError on failure.
 */
export interface StudentApi {
  /**
   * After a Firebase sign-in (phone code, or `signInWithCustomToken` after an
   * email code): swaps the fresh ID token for the session cookie.
   */
  startSession(idToken: string): Promise<Session>;
  signOut(): Promise<void>;
  sendEmailCode(request: SendEmailCodeRequest): Promise<EmailCodeSent>;
  checkEmailCode(request: CheckEmailCodeRequest): Promise<EmailCodeSignIn>;
  /** Throws ApiError 401 when signed out. */
  account(): Promise<Account>;
  /** null until the student saves the profile form. */
  profile(): Promise<Profile | null>;
  saveProfile(request: SaveProfileRequest): Promise<Profile>;
  acceptPolicy(request: RecordConsentRequest): Promise<Consent>;
  enrolments(): Promise<Enrolment[]>;
  enrol(request: CreateEnrolmentRequest): Promise<Enrolment>;
  /** Opens a Razorpay order for the enrolment's plan; the screen then opens Checkout. */
  startPayment(enrolmentId: string): Promise<StartPaymentResponse>;
  /** Newest first: the receipts list. */
  payments(): Promise<Payment[]>;
  payment(paymentId: string): Promise<Payment>;
  /** What Checkout handed back. The payment stays pending until Razorpay's webhook. */
  checkoutResult(paymentId: string, request: CheckoutResultRequest): Promise<Payment>;
}

let instance: StudentApi | undefined;

/** One per browser tab: it keeps the CSRF token in memory only. Client code only. */
export function studentApi(): StudentApi {
  instance ??= createHttpStudentApi(apiBaseUrl());
  return instance;
}
