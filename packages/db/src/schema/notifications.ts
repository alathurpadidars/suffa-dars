// module: notifications (lane 2). Emails sent to a person about their own
// enrolment and payments (docs/24-email.md). Words: docs/glossary.md.
import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';
import { users } from './identity';

/**
 * One row per email we decided to send, e.g. the receipt of one payment. The
 * unique (kind, entity_id) makes each email go out once, however often the
 * event that asks for it arrives. No address or text is kept here.
 */
export const emailDeliveries = pgTable(
  'email_deliveries',
  {
    id: id(),
    /** receipt: a payment's receipt; welcome: a place that turned active. */
    kind: text('kind').notNull(),
    /** The payment (receipt) or enrolment (welcome) the email is about. */
    entityId: uuid('entity_id').notNull(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** sending, then sent or failed; no_address when the person has no email address. */
    status: text('status').notNull().default('sending'),
    ...timestamps(),
  },
  (t) => [
    unique('email_deliveries_kind_entity_unique').on(t.kind, t.entityId),
    index('email_deliveries_user_id_idx').on(t.userId),
    check('email_deliveries_kind_check', sql`${t.kind} in ('receipt', 'welcome')`),
    check(
      'email_deliveries_status_check',
      sql`${t.status} in ('sending', 'sent', 'failed', 'no_address')`,
    ),
  ],
);
