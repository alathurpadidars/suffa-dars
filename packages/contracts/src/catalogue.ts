import { z } from 'zod';
import { AmountMinor, Currency } from './common';
import { SubjectOption } from './curriculum';
import { AccessLevel, MediaType } from './media';

// ---------------------------------------------------------------------------
// Public catalogue: what a visitor sees before signing in.
//
// Owner: curriculum module (seat B). Status: PROPOSED. A "course" here is what a
// student applies to and pays for: a programme's open batch (docs/06 programs and
// batches), or a free series. The API may serve it from GET /v1/programs and
// GET /v1/batches?open=true; the web only needs this shape.
//
// Endpoints (proposed, public, cacheable):
//   GET /v1/courses                  -> ListCoursesResponse
//   GET /v1/courses/{code}           -> Course              (404 COURSE_NOT_FOUND)
//   GET /v1/classes?access=free      -> ListPublicClassesResponse (published, free)
//   GET /v1/classes/{classId}        -> PublicClass         (404 CLASS_NOT_FOUND)
// ---------------------------------------------------------------------------

/** Who may enrol: one track, or everyone (free series). */
export const CourseAudience = z.enum(['men', 'women', 'all']);
export type CourseAudience = z.infer<typeof CourseAudience>;

export const Course = z.object({
  id: z.uuid(),
  /** Stable code used in the address, e.g. "dars-men-1448". */
  code: z.string(),
  title: z.string(),
  /** One or two sentences from the academic team. */
  summary: z.string(),
  audience: CourseAudience,
  isFree: z.boolean(),
  /** Fee in paise. null: not announced yet (open question Q2/K1). */
  feeMinor: AmountMinor.nullable(),
  currency: Currency,
  /** First class day, Gregorian. The web shows the Hijri date beside it. */
  startsOn: z.iso.date().nullable(),
  /** e.g. "1 year" in the request's locale. */
  durationText: z.string().nullable(),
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
