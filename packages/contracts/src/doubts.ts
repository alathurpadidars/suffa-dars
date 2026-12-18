import { z } from 'zod';
import { requiredText, Track } from './common';
import { SubjectOption } from './curriculum';

// ---------------------------------------------------------------------------
// @deprecated for learning: replaced by ./learning (#90). Kept only until the
// website's sample screens move over; build nothing new on this file.
//
// Doubts: a student's question about a class, answered by a teacher.
//
// Owner: doubts module (seat B). Status: PROPOSED.
// Answers are academic content: only teachers write them (CLAUDE.md rule 1).
//
// Endpoints (proposed):
//   POST /v1/classes/{classId}/doubts   AskDoubtRequest -> StudentDoubt (201)
//                                       the student must be allowed to watch the class
//   GET  /v1/me/doubts                  -> ListStudentDoubtsResponse
//   GET  /v1/admin/doubts               -> ListAdminDoubtsResponse     doubt.view
//   GET  /v1/admin/doubts/{doubtId}     -> AdminDoubt (404)            doubt.view
//   PUT  /v1/admin/doubts/{doubtId}/answer  AnswerDoubtRequest -> AdminDoubt  doubt.answer
//
// Privacy: an anonymous doubt never carries the student's name, also not to staff.
// Women's-track doubts follow the rule in ./students.
// ---------------------------------------------------------------------------

export const DoubtStatus = z.enum(['open', 'answered']);
export type DoubtStatus = z.infer<typeof DoubtStatus>;

export const DOUBT_MAX = 2000;
export const ANSWER_MAX = 4000;

export const DoubtAnswer = z.object({
  body: z.string(),
  /** Display name of the teacher, e.g. "Ustad …". */
  answeredBy: z.string(),
  answeredAt: z.iso.datetime(),
});
export type DoubtAnswer = z.infer<typeof DoubtAnswer>;

const DoubtBase = z.object({
  id: z.uuid(),
  class: z.object({ id: z.uuid(), title: z.string() }),
  subject: SubjectOption.nullable(),
  body: z.string(),
  isAnonymous: z.boolean(),
  status: DoubtStatus,
  createdAt: z.iso.datetime(),
  answer: DoubtAnswer.nullable(),
});

export const StudentDoubt = DoubtBase;
export type StudentDoubt = z.infer<typeof StudentDoubt>;

export const AdminDoubt = DoubtBase.extend({
  /** null when the student asked anonymously. */
  askedBy: z.object({ id: z.uuid(), fullName: z.string() }).nullable(),
  track: Track,
});
export type AdminDoubt = z.infer<typeof AdminDoubt>;

export const ListStudentDoubtsResponse = z.object({ items: z.array(StudentDoubt) });
export const ListAdminDoubtsResponse = z.object({ items: z.array(AdminDoubt) });

export const AskDoubtRequest = z.object({
  body: requiredText(DOUBT_MAX),
  isAnonymous: z.boolean(),
});
export type AskDoubtRequest = z.infer<typeof AskDoubtRequest>;

export const AnswerDoubtRequest = z.object({
  body: requiredText(ANSWER_MAX),
});
export type AnswerDoubtRequest = z.infer<typeof AnswerDoubtRequest>;

export const DoubtProblemCode = {
  notFound: 'DOUBT_NOT_FOUND',
} as const;
