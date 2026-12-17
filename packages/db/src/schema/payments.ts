// module: payments (lane 2). Money a student paid for an enrolment, and the
// provider notifications that confirmed it. Words: docs/glossary.md.
// Rules: docs/07-finance.md §4, AGENTS.md rules 4 and 5.
import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';
import { courses, plans } from './courses';
import { enrolments } from './enrolments';
import { users } from './identity';

/**
 * One payment for one enrolment, at the plan's price when it started. The
 * status turns `paid` only from a verified provider notification (webhook),
 * never from the browser; the receipt number is given then.
 */
export const payments = pgTable(
  'payments',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    enrolmentId: uuid('enrolment_id')
      .notNull()
      .references(() => enrolments.id, { onDelete: 'restrict' }),
    /** Copied from the enrolment so lists and the women's-track filter need no other module's tables. */
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'restrict' }),
    planId: uuid('plan_id')
      .notNull()
      .references(() => plans.id, { onDelete: 'restrict' }),
    track: text('track').notNull(),
    /** Whole paise (AGENTS.md rule 4). */
    amountMinor: integer('amount_minor').notNull(),
    currency: text('currency').notNull().default('INR'),
    provider: text('provider').notNull(),
    status: text('status').notNull().default('pending'),
    method: text('method'),
    /** Razorpay order id (order_…), made before Checkout opens. */
    providerOrderId: text('provider_order_id').unique(),
    /** Razorpay payment id (pay_…), from the webhook. */
    providerPaymentId: text('provider_payment_id').unique(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    receiptNo: text('receipt_no').unique(),
    ...timestamps(),
  },
  (t) => [
    index('payments_user_id_created_at_idx').on(t.userId, t.createdAt),
    index('payments_enrolment_id_idx').on(t.enrolmentId),
    index('payments_course_id_idx').on(t.courseId),
    index('payments_plan_id_idx').on(t.planId),
    index('payments_status_created_at_idx').on(t.status, t.createdAt),
    check('payments_amount_minor_check', sql`${t.amountMinor} > 0`),
    check('payments_currency_check', sql`${t.currency} = 'INR'`),
    check('payments_track_check', sql`${t.track} in ('men', 'women')`),
    check('payments_provider_check', sql`${t.provider} in ('razorpay', 'google_play', 'manual')`),
    check('payments_status_check', sql`${t.status} in ('pending', 'paid', 'failed', 'refunded')`),
    check(
      'payments_method_check',
      sql`${t.method} is null or ${t.method} in ('upi', 'card', 'netbanking', 'wallet', 'other')`,
    ),
    check(
      'payments_paid_check',
      sql`(${t.status} in ('paid', 'refunded')) = (${t.paidAt} is not null and ${t.receiptNo} is not null)`,
    ),
  ],
);

/**
 * Every provider notification we acted on, by the provider's event id. A
 * notification sent again finds its row here and is not processed twice.
 * No payload is kept: it holds the payer's contact details.
 */
export const paymentEvents = pgTable(
  'payment_events',
  {
    id: id(),
    provider: text('provider').notNull(),
    eventId: text('event_id').notNull(),
    type: text('type').notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('payment_events_provider_event_id_unique').on(t.provider, t.eventId),
    check('payment_events_provider_check', sql`${t.provider} in ('razorpay', 'google_play')`),
  ],
);

/** The last receipt number given in each financial year (April to March, India). */
export const receiptCounters = pgTable(
  'receipt_counters',
  {
    /** e.g. 2026-27 */
    financialYear: text('financial_year').primaryKey(),
    lastNo: integer('last_no').notNull(),
    ...timestamps(),
  },
  (t) => [
    check('receipt_counters_financial_year_check', sql`${t.financialYear} ~ '^[0-9]{4}-[0-9]{2}$'`),
    check('receipt_counters_last_no_check', sql`${t.lastNo} > 0`),
  ],
);
