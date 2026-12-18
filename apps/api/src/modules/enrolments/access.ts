import type { AccessStatus, EnrolmentStatus } from './schemas';

// When the paid lessons are open (glossary "Access"; decision log D-20).

/** Midnight at the start of a date in India, where the batches' days are set. */
export function startOfIndianDay(date: string): Date {
  return new Date(`${date}T00:00:00+05:30`);
}

/** The same time `months` calendar months later; 31 Jan + 1 month is 28 or 29 Feb. */
export function addMonths(from: Date, months: number): Date {
  const result = new Date(from.getTime());
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

/**
 * The end of the paid months after a payment (decision log D-20). The months
 * count from the batch's first class day, or from the moment of payment for a
 * student who pays after classes have started. A renewal paid while access is
 * still open continues from its end, so no paid day is lost.
 */
export function accessUntilAfterPayment(input: {
  batchStartsOn: string;
  paidAt: Date;
  months: number;
  currentAccessUntil: Date | null;
}): Date {
  const start = Math.max(
    startOfIndianDay(input.batchStartsOn).getTime(),
    input.paidAt.getTime(),
    input.currentAccessUntil?.getTime() ?? 0,
  );
  return addMonths(new Date(start), input.months);
}

/** Whether the paid lessons are open now (contract: AccessStatus). */
export function accessOf(
  status: EnrolmentStatus,
  accessUntil: Date | null,
  now: Date = new Date(),
): AccessStatus {
  if (status === 'completed' || status === 'dropped' || status === 'suspended') return 'ended';
  if (status === 'active' && accessUntil !== null && accessUntil > now) return 'active';
  return 'payment_due';
}
