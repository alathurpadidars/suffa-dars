// Events this module sends to other modules (`enrolment.<past-tense verb>`, src/core/events.ts).

/**
 * Staff enrolled a student by hand: the place is active. (A place opened by a
 * payment is told by `payment.confirmed`, sent once the payment is saved.)
 */
export type EnrolmentActivated = {
  enrolmentId: string;
  userId: string;
  source: 'manual' | 'scholarship';
};

declare module '../../core/events' {
  interface DomainEvents {
    'enrolment.activated': EnrolmentActivated;
  }
}

export const enrolmentEvents = { activated: 'enrolment.activated' } as const;
