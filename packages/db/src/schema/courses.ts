// module: courses (lane 1 sets it up in phase 1; owner after that: AGENTS.md
// "Team and lanes"). What a student can join, what it teaches and what it costs.
// Words: docs/glossary.md, "Product words". Decisions: docs/decision-log.md D-02, D-04.
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';

/**
 * What a student joins: a paid course (Men's course, Women's course) or a free
 * course (Tahseen al-Qira'ah, Qasas al-Nabiyyin). The catalogue shows the
 * published ones to everyone, the women's course included; what is private to
 * the women's track is its students and their data, not the course itself.
 */
export const courses = pgTable(
  'courses',
  {
    id: id(),
    /** Stable, used in addresses: `men`, `women`, `tahseen`, `qasas`. */
    code: text('code').notNull().unique(),
    titleEn: text('title_en').notNull(),
    titleMl: text('title_ml'),
    titleAr: text('title_ar'),
    /** One or two sentences from the academic team; null until they write it. */
    summaryEn: text('summary_en'),
    summaryMl: text('summary_ml'),
    /** Who may join: one track for a paid course, everyone for a free one. */
    audience: text('audience').notNull(),
    isFree: boolean('is_free').notNull().default(false),
    /** `video` lessons, or `audio` parts (an audiobook). */
    format: text('format').notNull().default('video'),
    /** Length of a paid course in years; null for a free course, which has no end. */
    durationYears: integer('duration_years'),
    status: text('status').notNull().default('draft'),
    sortOrder: integer('sort_order').notNull().default(0),
    ...timestamps(),
  },
  (t) => [
    check('courses_code_check', sql`${t.code} ~ '^[a-z][a-z0-9-]{0,39}$'`),
    check('courses_audience_check', sql`${t.audience} in ('men', 'women', 'all')`),
    check('courses_format_check', sql`${t.format} in ('video', 'audio')`),
    check('courses_status_check', sql`${t.status} in ('draft', 'published', 'archived')`),
    check(
      'courses_duration_years_check',
      sql`${t.durationYears} is null or ${t.durationYears} between 1 and 10`,
    ),
    // A paid course belongs to one track; only a free course is for everyone.
    check('courses_paid_track_check', sql`${t.isFree} or ${t.audience} in ('men', 'women')`),
  ],
);

/**
 * One kitab taught as a numbered series of lessons, e.g. Fiqh (Kitab
 * al-Mutafarrid). A subject is shared: the Men's course and the Women's course
 * both teach Fiqh in year 1, so its lessons are recorded and stored once.
 */
export const subjects = pgTable(
  'subjects',
  {
    id: id(),
    /** Stable: `FIQH`, `TASAWWUF`, `TAHSEEN`, `QASAS`. */
    code: text('code').notNull().unique(),
    titleEn: text('title_en').notNull(),
    titleMl: text('title_ml'),
    titleAr: text('title_ar'),
    /** The kitab's name, copied from the academic team's documents. */
    kitabTitleAr: text('kitab_title_ar'),
    kitabTitleEn: text('kitab_title_en'),
    ...timestamps(),
  },
  (t) => [check('subjects_code_check', sql`${t.code} ~ '^[A-Z][A-Z0-9_]{0,39}$'`)],
);

/** Which subjects a course teaches, and in which year of the course. */
export const courseSubjects = pgTable(
  'course_subjects',
  {
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'restrict' }),
    yearNo: integer('year_no').notNull().default(1),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.courseId, t.subjectId] }),
    index('course_subjects_subject_id_idx').on(t.subjectId),
    check('course_subjects_year_no_check', sql`${t.yearNo} between 1 and 10`),
  ],
);

/**
 * One numbered lesson of a subject (a "part" in an audiobook). The academic
 * PDFs call it a module. Titles are copied from the academic team's documents,
 * never written by us (AGENTS.md rule 1). The recording comes with the media
 * module; when a lesson opens for a batch comes with the lesson schedule.
 */
export const lessons = pgTable(
  'lessons',
  {
    id: id(),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    number: integer('number').notNull(),
    kind: text('kind').notNull().default('teaching'),
    titleAr: text('title_ar'),
    titleMl: text('title_ml'),
    titleEn: text('title_en'),
    /** What the lesson covers in the kitab: a bab, a surah number or a hadith range. */
    referenceType: text('reference_type'),
    referenceValue: text('reference_value'),
    ...timestamps(),
  },
  (t) => [
    unique('lessons_subject_number_unique').on(t.subjectId, t.number),
    check('lessons_number_check', sql`${t.number} between 1 and 999`),
    check('lessons_kind_check', sql`${t.kind} in ('teaching', 'revision', 'special')`),
    check('lessons_reference_type_check', sql`${t.referenceType} in ('bab', 'surah', 'hadith')`),
    check(
      'lessons_reference_check',
      sql`(${t.referenceType} is null) = (${t.referenceValue} is null)`,
    ),
  ],
);

/**
 * How often a student pays for a paid course: every 3 months, every 6 months
 * or the full year (D-04). Money is an integer number of paise (AGENTS.md
 * rule 4). A price change retires the old plan and adds a new one, so a
 * payment always points at the price it was made for.
 */
export const plans = pgTable(
  'plans',
  {
    id: id(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'restrict' }),
    months: integer('months').notNull(),
    priceMinor: integer('price_minor').notNull(),
    /** The price it is shown against ("₹899, was ₹1,000"); the same as price_minor when there is no saving. */
    listPriceMinor: integer('list_price_minor').notNull(),
    currency: text('currency').notNull().default('INR'),
    status: text('status').notNull().default('active'),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('plans_course_months_active_unique')
      .on(t.courseId, t.months)
      .where(sql`${t.status} = 'active'`),
    check('plans_months_check', sql`${t.months} between 1 and 24`),
    check('plans_price_minor_check', sql`${t.priceMinor} > 0`),
    check('plans_list_price_minor_check', sql`${t.listPriceMinor} >= ${t.priceMinor}`),
    check('plans_currency_check', sql`${t.currency} = 'INR'`),
    check('plans_status_check', sql`${t.status} in ('active', 'retired')`),
  ],
);

/**
 * One intake of a paid course, e.g. Men 1448. Students enrol in a batch; its
 * lessons open on the batch's schedule. Free courses have no batches.
 */
export const batches = pgTable(
  'batches',
  {
    id: id(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'restrict' }),
    /** Stable: `men-1448`. */
    code: text('code').notNull().unique(),
    /** First class day (1 Ramadan), Gregorian. Set once the moon sighting is announced. */
    startsOn: date('starts_on').notNull(),
    endsOn: date('ends_on'),
    status: text('status').notNull().default('planned'),
    ...timestamps(),
  },
  (t) => [
    index('batches_course_id_idx').on(t.courseId),
    check('batches_code_check', sql`${t.code} ~ '^[a-z][a-z0-9-]{0,39}$'`),
    check(
      'batches_status_check',
      sql`${t.status} in ('planned', 'admissions_open', 'running', 'ended')`,
    ),
    check('batches_dates_check', sql`${t.endsOn} is null or ${t.endsOn} > ${t.startsOn}`),
  ],
);
