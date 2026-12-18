import type { Enrolment, Payment } from '@suffa/contracts/admissions';

// Rules for the "My course" page (#38), kept apart from the screen so they are tested.

/**
 * The day lessons open (the batch's first class day, 1 Ramadan), while it is
 * still ahead. null once the day has come: the lessons are open, or wait only
 * for payment.
 */
export function lessonsOpenOn(enrolment: Enrolment, now: Date): string | null {
  const today = now.toISOString().slice(0, 10);
  return enrolment.batch.startsOn > today ? enrolment.batch.startsOn : null;
}

/** Receipts: the payments that were paid (or paid and refunded), newest first. */
export function receiptsOf(payments: Payment[]): Payment[] {
  return payments
    .filter((payment) => payment.receiptNo !== null && payment.paidAt !== null)
    .sort((a, b) => (b.paidAt ?? '').localeCompare(a.paidAt ?? ''));
}

/**
 * True while a payment for this enrolment is started but not confirmed by
 * Razorpay's webhook yet (AGENTS.md rule 5): the page says "Do not pay again".
 */
export function isPaymentWaiting(enrolment: Enrolment, payments: Payment[]): boolean {
  return payments.some(
    (payment) => payment.enrolmentId === enrolment.id && payment.status === 'pending',
  );
}
