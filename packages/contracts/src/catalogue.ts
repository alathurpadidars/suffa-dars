import { z } from 'zod';
import { AmountMinor, Currency } from './common';
import { SubjectOption } from './curriculum';
import { AccessLevel, MediaType } from './media';

// ---------------------------------------------------------------------------
// Public catalogue: what a visitor sees before signing in.
//
// Owner: courses module (apps/api/src/modules/courses). Courses and plans are
// IMPLEMENTED (phase 1 step 6); classes are still PROPOSED. Words: docs/glossary.md.
// Decisions: docs/decision-log.md D-02 (courses), D-04 (fees).
//
// Endpoints (public, cacheable; text in the locale of Accept-Language, ml or en):
//   GET /v1/courses                  -> ListCoursesResponse
//   GET /v1/courses/{code}           -> Course              (404 COURSE_NOT_FOUND)
//   GET /v1/classes?access=free      -> ListPublicClassesResponse (PROPOSED)
//   GET /v1/classes/{classId}        -> PublicClass         (PROPOSED, 404 CLASS_NOT_FOUND)
// ---------------------------------------------------------------------------

/** Who may enrol: one track for a paid course, everyone for a free course. */
export const CourseAudience = z.enum(['men', 'women', 'all']);
export type CourseAudience = z.infer<typeof CourseAudience>;

/** Video lessons, or the parts of an audiobook (Qasas al-Nabiyyin). */
export const CourseFormat = z.enum(['video', 'audio']);
export type CourseFormat = z.infer<typeof CourseFormat>;

/**
 * How often a student pays for a paid course (D-04). The same for any package
 * (Fiqh, Tasawwuf or both). Prices are whole paise.
 */
export const Plan = z.object({
  id: z.uuid(),
  /** 3, 6 or 12. */
  months: z.int().positive(),
  priceMinor: AmountMinor,
  /** The price it is shown against ("₹899, was ₹1,000"); equal to priceMinor when there is no saving. */
  listPriceMinor: AmountMinor,
  currency: Currency,
});
export type Plan = z.infer<typeof Plan>;

export const Course = z.object({
  id: z.uuid(),
  /** Stable code used in the address: "men", "women", "tahseen", "qasas". */
  code: z.string(),
  title: z.string(),
  /** One or two sentences from the academic team; null until they write it. */
  summary: z.string().nullable(),
  audience: CourseAudience,
  isFree: z.boolean(),
  format: CourseFormat,
  /**
   * Deprecated: use `plans`. The full-year price in paise, kept until the
   * website shows plans; 0 for a free course, null when no plan is on sale.
   */
  feeMinor: AmountMinor.nullable(),
  currency: Currency,
  /** Plans on sale, shortest first. Empty for a free course. */
  plans: z.array(Plan),
  /** First class day of the next batch, Gregorian. The web shows the Hijri date beside it. */
  startsOn: z.iso.date().nullable(),
  /** Length of a paid course in years; null for a free course. */
  durationYears: z.int().positive().nullable(),
  /** e.g. "1 year" in the request's locale; null for a free course. */
  durationText: z.string().nullable(),
  /** The subjects taught, year by year. */
  subjects: z.array(SubjectOption),
});
export type Course = z.infer<typeof Course>;

export const ListCoursesResponse = z.object({ items: z.array(Course) });
export type ListCoursesResponse = z.infer<typeof ListCoursesResponse>;

/** A published class as the public site shows it. Never includes the media reference. */
export const PublicClass = z.object({
  id: z.uuid(),
  title: z.string(),
  subject: SubjectOption,
  mediaType: MediaType,
  accessLevel: AccessLevel,
  thumbnailRef: z.string().nullable(),
  publishedAt: z.iso.datetime(),
});
export type PublicClass = z.infer<typeof PublicClass>;

export const ListPublicClassesResponse = z.object({ items: z.array(PublicClass) });
export type ListPublicClassesResponse = z.infer<typeof ListPublicClassesResponse>;

export const CatalogueProblemCode = {
  courseNotFound: 'COURSE_NOT_FOUND',
  classNotFound: 'CLASS_NOT_FOUND',
} as const;
