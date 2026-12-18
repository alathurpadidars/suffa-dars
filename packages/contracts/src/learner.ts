import { z } from 'zod';
import { Course } from './catalogue';
import { CountryCode, Email, Gender, PhoneE164, requiredText, Track } from './common';
import { SubjectOption } from './curriculum';
import { AccessLevel, MediaType } from './media';
import { Enrolment, STUDENT_NAME_MAX } from './students';

// ---------------------------------------------------------------------------
// @deprecated for learning: replaced by ./learning (#90). Kept only until the
// website's sample screens move over; build nothing new on this file.
//
// The student side: sign-in, profile, My learning, lessons. The Android app uses
// the same endpoints (docs/14), so web and app show the same things.
//
// Owner: auth (seat A), learning (seat B). Status: PROPOSED.
//
// Sign-in (docs/02 section 4, docs/13 section 5). No passwords.
//   POST /v1/auth/code          SendCodeRequest -> SendCodeResponse
//        WhatsApp and email codes come from our API; for SMS the web runs Firebase's
//        phone flow and exchanges the ID token (POST /v1/auth/firebase/exchange).
//   POST /v1/auth/code/verify   VerifyCodeRequest -> VerifyCodeResponse (sets the session cookie)
//   PUT  /v1/me/profile         replaced by ./admissions (#21)
//   GET  /v1/me                 -> Me (401 when signed out)
//   POST /v1/auth/sign-out
//
// Learning:
//   GET  /v1/me/learning                    -> LearningResponse
//   GET  /v1/me/classes/{classId}           -> Lesson (403 CLASS_LOCKED, 404)
//   POST /v1/courses/{courseId}/applications -> Enrolment
//        (replaced by POST /v1/me/enrolments in ./admissions, #21)
//        free course: active at once; paid course: pending_payment until Razorpay's
//        verified webhook (CLAUDE.md rule 5). 409 ALREADY_ENROLLED, 400 WRONG_TRACK.
// ---------------------------------------------------------------------------

export const CodeChannel = z.enum(['whatsapp', 'sms', 'email']);
export type CodeChannel = z.infer<typeof CodeChannel>;

export const SendCodeRequest = z.discriminatedUnion('channel', [
  z.object({ channel: z.enum(['whatsapp', 'sms']), phone: PhoneE164 }),
  z.object({ channel: z.literal('email'), email: Email }),
]);
export type SendCodeRequest = z.infer<typeof SendCodeRequest>;

export const SendCodeResponse = z.object({
  challengeId: z.string(),
  channel: CodeChannel,
  /** Where the code went, partly hidden: "+971 •••• 4567". */
  sentTo: z.string(),
});
export type SendCodeResponse = z.infer<typeof SendCodeResponse>;

export const OTP_LENGTH = 6;

export const VerifyCodeRequest = z.object({
  challengeId: z.string(),
  code: z.string({ error: 'required' }).regex(/^\d{6}$/, { error: 'invalid' }),
});
export type VerifyCodeRequest = z.infer<typeof VerifyCodeRequest>;

export const VerifyCodeResponse = z.object({
  /** "needs_profile": a new account; ask for name, gender and country next. */
  result: z.enum(['signed_in', 'needs_profile']),
});
export type VerifyCodeResponse = z.infer<typeof VerifyCodeResponse>;

/** @deprecated Use `SaveProfileRequest` in ./admissions (#21). */
export const CompleteProfileRequest = z.object({
  fullName: requiredText(STUDENT_NAME_MAX),
  gender: Gender,
  country: CountryCode,
  whatsapp: PhoneE164.nullable(),
});
export type CompleteProfileRequest = z.infer<typeof CompleteProfileRequest>;

/** @deprecated Use `Account` in ./account and `Profile` in ./admissions (#21). */
export const Me = z.object({
  id: z.uuid(),
  fullName: z.string(),
  gender: Gender,
  track: Track,
  phone: z.string().nullable(),
  email: z.string().nullable(),
  whatsapp: z.string().nullable(),
  country: z.string(),
});
export type Me = z.infer<typeof Me>;

export const LearnerClass = z.object({
  id: z.uuid(),
  title: z.string(),
  subject: SubjectOption,
  mediaType: MediaType,
  accessLevel: AccessLevel,
  publishedAt: z.iso.datetime(),
  /** Whether this student may watch it now. Locked classes are listed so the course reads whole. */
  canWatch: z.boolean(),
});
export type LearnerClass = z.infer<typeof LearnerClass>;

export const MyCourse = z.object({
  course: Course,
  enrolment: Enrolment.omit({ course: true }),
  classes: z.array(LearnerClass),
});
export type MyCourse = z.infer<typeof MyCourse>;

export const LearningResponse = z.object({
  courses: z.array(MyCourse),
  freeClasses: z.array(LearnerClass),
});
export type LearningResponse = z.infer<typeof LearningResponse>;

export const Lesson = z.object({
  class: LearnerClass,
  /** A short-lived signed Cloudflare Stream (HLS) or storage URL; null while it is prepared. */
  playback: z.object({ url: z.url() }).nullable(),
});
export type Lesson = z.infer<typeof Lesson>;

export const LearnerProblemCode = {
  signedOut: 'SIGNED_OUT',
  codeInvalid: 'CODE_INVALID',
  classLocked: 'CLASS_LOCKED',
  alreadyEnrolled: 'ALREADY_ENROLLED',
  wrongTrack: 'WRONG_TRACK',
} as const;
