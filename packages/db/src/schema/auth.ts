// module: auth (lane 2). One-time sign-in codes sent by email (#28).
import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';

/**
 * A 6-digit sign-in code sent to an email address. The code itself is never
 * stored: only a salted hash of it. A code works once, for ten
 * minutes, and stops working after five wrong tries or when a newer code is sent.
 */
export const emailCodes = pgTable(
  'email_codes',
  {
    id: id(),
    // PII: always lower case
    email: text('email').notNull(),
    /** `<salt>:<sha256 of salt:code>`, hex. */
    codeHash: text('code_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    /** Wrong tries so far. */
    attempts: integer('attempts').notNull().default(0),
    /** When it was used, or replaced by a newer code; null while it still works. */
    usedAt: timestamp('used_at', { withTimezone: true }),
    ...timestamps(),
  },
  (t) => [
    index('email_codes_email_created_at_idx').on(t.email, t.createdAt),
    check('email_codes_email_lower_check', sql`${t.email} = lower(${t.email})`),
    check('email_codes_attempts_check', sql`${t.attempts} >= 0`),
  ],
);
