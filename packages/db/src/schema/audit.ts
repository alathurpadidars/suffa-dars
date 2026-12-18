// module: audit (lane 2 after phase 1). Who did what: staff actions, and every
// read of women's-track personal data (docs/02-users-and-roles.md §2).
import { sql } from 'drizzle-orm';
import { check, index, inet, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { id } from './columns';
import { users } from './identity';

/** Written once, never changed: no `updated_at`. */
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: id(),
    /** Null for the system itself (a job, a webhook). */
    actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    /** `<module>.<verb>`, e.g. `enrolment.created_by_hand`. */
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    // PII
    ip: inet('ip'),
    /**
     * The track of the student the line is about (men or women), or null when
     * it is about no student. Staff without women_track.view never see the
     * women's-track lines (AGENTS.md rule 6).
     */
    track: text('track'),
    /** Extra facts, e.g. the reason. Never secrets, codes or card details. */
    meta: jsonb('meta').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('audit_logs_entity_idx').on(t.entityType, t.entityId),
    index('audit_logs_actor_created_idx').on(t.actorUserId, t.createdAt),
    check('audit_logs_track_check', sql`${t.track} in ('men', 'women')`),
  ],
);
