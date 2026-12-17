// module: enrolments (lane 2). A student's place in a batch of a paid course,
// with the subjects they chose (the package) and how often they pay (the plan).
// Words: docs/glossary.md. Decisions: docs/decision-log.md D-02, D-04, D-20.
import { sql } from 'drizzle-orm';
import {
  check,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';
import { batches, courses, plans, subjects } from './courses';
import { users } from './identity';

/**
 * One student's place in one batch. Free courses need none. The status moves
 * pending_payment -> active when the first payment is confirmed (payments
 * module) or staff enrol the student by hand; `access_until` is set then.
 */
export const enrolments = pgTable(
  'enrolments',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'restrict' }),
    batchId: uuid('batch_id')
      .notNull()
      .references(() => batches.id, { onDelete: 'restrict' }),
    /** The plan chosen, at its price (a price change retires a plan, never edits it). */
    planId: uuid('plan_id')
      .notNull()
      .references(() => plans.id, { onDelete: 'restrict' }),
    /**
     * The course's track, copied here so staff lists can apply the women's-track
     * filter (AGENTS.md rule 6) without reading another module's tables.
     */
    track: text('track').notNull(),
    status: text('status').notNull().default('pending_payment'),
    source: text('source').notNull().default('paid'),
    /** End of the paid months (decision log D-20); null until the first payment. */
    accessUntil: timestamp('access_until', { withTimezone: true }),
    activatedAt: timestamp('activated_at', { withTimezone: true }),
    ...timestamps(),
  },
  (t) => [
    // One place per student per course, unless an earlier one ended.
    uniqueIndex('enrolments_user_course_live_unique')
      .on(t.userId, t.courseId)
      .where(sql`${t.status} in ('pending_payment', 'active', 'suspended')`),
    index('enrolments_course_id_idx').on(t.courseId),
    index('enrolments_batch_id_idx').on(t.batchId),
    index('enrolments_plan_id_idx').on(t.planId),
    index('enrolments_status_created_at_idx').on(t.status, t.createdAt),
    check('enrolments_track_check', sql`${t.track} in ('men', 'women')`),
    check(
      'enrolments_status_check',
      sql`${t.status} in ('pending_payment', 'active', 'completed', 'dropped', 'suspended')`,
    ),
    check('enrolments_source_check', sql`${t.source} in ('paid', 'manual', 'scholarship')`),
    check(
      'enrolments_active_dates_check',
      sql`${t.status} = 'pending_payment' or ${t.activatedAt} is not null`,
    ),
  ],
);

/** The subjects of an enrolment: Fiqh, Tasawwuf or both (the package). */
export const enrolmentSubjects = pgTable(
  'enrolment_subjects',
  {
    enrolmentId: uuid('enrolment_id')
      .notNull()
      .references(() => enrolments.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'restrict' }),
  },
  (t) => [
    primaryKey({ columns: [t.enrolmentId, t.subjectId] }),
    index('enrolment_subjects_subject_id_idx').on(t.subjectId),
  ],
);
