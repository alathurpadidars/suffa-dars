import { AdmissionsProblemCode, type Payment } from '@suffa/contracts/admissions';
import type { Plan } from '@suffa/contracts/catalogue';
import { NETWORK_ERROR } from '../api/api-error';

// Rules for the apply and payment-result pages (#37), kept apart from the screens
// so they are tested. The page never decides that a payment is paid: it reads the
// status from the API, which learns it from Razorpay's verified webhook (AGENTS.md rule 5).

/** The saving shown beside a plan ("was ₹1,000"), or null when there is none. */
export function planSaving(plan: Plan): number | null {
  const saving = plan.listPriceMinor - plan.priceMinor;
  return saving > 0 ? saving : null;
}

/** What the result page shows for a payment's status. */
export type PaymentOutcome = 'paid' | 'pending' | 'failed' | 'refunded';

export function paymentOutcome(payment: Payment): PaymentOutcome {
  return payment.status;
}

/** How often the result page asks again while the payment is "pending". */
export const PAYMENT_POLL_MS = 3000;
/** After this long, it stops asking and says the payment is still being checked. */
export const PAYMENT_POLL_FOR_MS = 3 * 60 * 1000;

/** The words on the apply page for a failed step (learn.apply.problems). */
export type ApplyProblem =
  | 'needsDetails'
  | 'wrongTrack'
  | 'admissionsClosed'
  | 'alreadyEnrolled'
  | 'nothingDue'
  | 'planRetired'
  | 'paymentsNotSetUp'
  | 'providerFailed'
  | 'offline'
  | 'failed';

const PROBLEMS: Record<string, ApplyProblem> = {
  [AdmissionsProblemCode.profileRequired]: 'needsDetails',
  [AdmissionsProblemCode.consentRequired]: 'needsDetails',
  [AdmissionsProblemCode.profileNotFound]: 'needsDetails',
  [AdmissionsProblemCode.wrongTrack]: 'wrongTrack',
  [AdmissionsProblemCode.admissionsClosed]: 'admissionsClosed',
  [AdmissionsProblemCode.alreadyEnrolled]: 'alreadyEnrolled',
  [AdmissionsProblemCode.paymentNotDue]: 'nothingDue',
  [AdmissionsProblemCode.planRetired]: 'planRetired',
  [AdmissionsProblemCode.paymentsNotSetUp]: 'paymentsNotSetUp',
  [AdmissionsProblemCode.paymentProviderFailed]: 'providerFailed',
  [NETWORK_ERROR]: 'offline',
};

/** A problem code from the API, turned into the screen's words. Never the server's text. */
export function applyProblem(code: string | undefined): ApplyProblem {
  return (code && PROBLEMS[code]) || 'failed';
}
