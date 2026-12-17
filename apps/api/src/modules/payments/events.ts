// Events this module sends to other modules (`payment.<past-tense verb>`, src/core/events.ts).

/** Razorpay's verified webhook confirmed a payment (never the browser). */
export type PaymentConfirmed = {
  paymentId: string;
  userId: string;
  enrolmentId: string;
  /** True when this payment opened the place (its first payment), false for a renewal. */
  activated: boolean;
};

declare module '../../core/events' {
  interface DomainEvents {
    'payment.confirmed': PaymentConfirmed;
  }
}

export const paymentEvents = { confirmed: 'payment.confirmed' } as const;
