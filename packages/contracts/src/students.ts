import { z } from 'zod';
import { CountryCode, Email, Gender, PhoneE164, requiredText, Track } from './common';

// ---------------------------------------------------------------------------
// Students and enrolments, as staff see them.
//
// Owner: users and enrolments modules (seat A). Status: PROPOSED.
//
// Endpoints (proposed, staff only):
//   GET  /v1/admin/students              -> ListAdminStudentsResponse      student.view
//   GET  /v1/admin/students/{studentId}  -> AdminStudent (404)             student.view
//   POST /v1/admin/students              CreateStudentRequest -> AdminStudent (201)
//                                        student.create; 409 PHONE_TAKEN with
//                                        errors [{ field: "phone", code: "taken" }]
//
// Women's track privacy (CLAUDE.md rule 6, docs/02 section 2): staff without the
// `women_track.view` permission never receive women's-track students, their
// enrolments, payments or doubts. The API filters in the repository; asking for
// such a student answers 404, not 403, so the list does not leak who exists.
// ---------------------------------------------------------------------------

/** @deprecated Use `EnrolmentStatus` in ./admissions (#21). Kept until the website switches (#40). */
export const EnrolmentStatus = z.enum([
  'pending_payment',
  'active',
  'completed',
  'dropped',
  'suspended',
]);
export type EnrolmentStatus = z.infer<typeof EnrolmentStatus>;

/**
 * How the seat was given (docs/06 enrolments.source, plus "free" for free series).
 * @deprecated Use `EnrolmentSource` in ./admissions (#21); free courses need no enrolment.
 */
export const EnrolmentSource = z.enum(['paid', 'scholarship', 'manual', 'free']);
export type EnrolmentSource = z.infer<typeof EnrolmentSource>;

export const CourseRef = z.object({ id: z.uuid(), code: z.string(), title: z.string() });
export type CourseRef = z.infer<typeof CourseRef>;

/** @deprecated Use `Enrolment` in ./admissions (#21). Kept until the website switches (#40). */
export const Enrolment = z.object({
  id: z.uuid(),
  course: CourseRef,
  status: EnrolmentStatus,
  source: EnrolmentSource,
  createdAt: z.iso.datetime(),
  activatedAt: z.iso.datetime().nullable(),
});
export type Enrolment = z.infer<typeof Enrolment>;

export const AdminStudent = z.object({
  id: z.uuid(),
  fullName: z.string(),
  gender: Gender,
  track: Track,
  /** Null for a student who registered with email only. */
  phone: z.string().nullable(),
  whatsapp: z.string().nullable(),
  email: z.string().nullable(),
  country: z.string(),
  createdAt: z.iso.datetime(),
  enrolments: z.array(Enrolment),
});
export type AdminStudent = z.infer<typeof AdminStudent>;

export const ListAdminStudentsResponse = z.object({ items: z.array(AdminStudent) });
export type ListAdminStudentsResponse = z.infer<typeof ListAdminStudentsResponse>;

export const STUDENT_NAME_MAX = 120;

/**
 * Add a student by hand, e.g. someone who paid at the dars office or got a free seat.
 * With a course, the enrolment starts active. The API checks the course's track.
 */
export const CreateStudentRequest = z.object({
  fullName: requiredText(STUDENT_NAME_MAX),
  gender: Gender,
  phone: PhoneE164,
  whatsapp: PhoneE164.nullable(),
  email: Email.nullable(),
  country: CountryCode,
  courseId: z.uuid({ error: 'invalid' }).nullable(),
  /** Only for a course: "manual" (paid outside SUFFA) or "scholarship" (free seat). */
  source: z.enum(['manual', 'scholarship']),
});
export type CreateStudentRequest = z.infer<typeof CreateStudentRequest>;

export const StudentProblemCode = {
  notFound: 'STUDENT_NOT_FOUND',
  phoneTaken: 'PHONE_TAKEN',
  wrongTrack: 'WRONG_TRACK',
} as const;
