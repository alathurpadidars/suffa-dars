import { z } from 'zod';
import { AccessStatus, BatchRef } from './admissions';
import { CourseFormat } from './catalogue';
import { FieldErrorCode, requiredOrInvalid, requiredText, Track } from './common';
import { SubjectOption } from './curriculum';
import { CourseRef } from './students';

// ---------------------------------------------------------------------------
// Learning: lessons, when they open, playback, progress, lesson recordings and
// the subject chats where students ask doubts. Status: PROPOSED in issue #90;
// the API builds it in #91-#94. Words: docs/glossary.md.
//
// One shape for the website (lane 4), the staff panel (lane 6), the Android app
// (lane 5) and the API (lane 3). Screens follow the V12 design (D-01). It
// replaces the older drafts in learner.ts, media.ts and doubts.ts, which stay
// until the website moves over.
//
// Students (Firebase sign-in, D-08; "optional" = guests get an answer too):
//   GET  /v1/me/learning                    -> MyLearning                     (#92)
//   GET  /v1/courses/{code}/lessons         -> CourseLessons (optional sign-in) (#92)
//   GET  /v1/lessons/{lessonId}?course={code} -> LessonDetail (optional sign-in) (#92)
//        404 LESSON_NOT_FOUND. A locked or not-yet-open lesson still answers, with
//        `playback: null`, so the screen can say why and what to do.
//   GET  /v1/me/schedule?from=&to=          -> MySchedule (dates, at most 60 days) (#92)
//   PUT  /v1/me/lessons/{lessonId}/progress SaveProgressRequest -> Progress    (#93)
//
// Who may watch (checked by the API, never the screen; hard rules 5 and 6):
//   - a free course (Tahseen, Qasas): every lesson for anyone signed in; guests
//     get the preview of lesson 1;
//   - a paid course: `lesson.watch`, a place in the course, the lesson's subject
//     in the package, and the lesson open for the batch (schedule). Paid months
//     follow D-20. When access ends, the lessons that opened while it was paid
//     stay open (glossary, "Access"); later ones are locked;
//   - everyone else: the PREVIEW_SECONDS preview of lesson 1, played from a
//     separate short clip, so a preview never opens the whole lesson.
//
// Staff (permissions in packages/db/src/seed/roles.ts; every change is audited):
//   GET  /v1/admin/subjects/{subjectId}/lessons -> AdminLessonList (media.upload)  (#91)
//   POST /v1/admin/lessons/{lessonId}/recordings StartRecordingRequest
//        -> RecordingUpload (201) (media.upload). The file goes from the browser
//        straight to the video service. It turns "ready" only when the service's
//        signed webhook says so (hard rule 5)                                    (#91)
//   POST /v1/admin/lessons/{lessonId}/notes  StartNotesUploadRequest -> FileUpload (201) (media.upload)
//   PUT  /v1/admin/lessons/{lessonId}/publication PublishLessonRequest -> AdminLesson
//        (media.publish; 409 RECORDING_NOT_READY)                                (#91)
//   GET  /v1/admin/batches/{batchId}/schedule -> BatchSchedule (media.publish)    (#92)
//   PUT  /v1/admin/batches/{batchId}/schedule SaveScheduleRequest -> BatchSchedule (#92)
//
// Subject chats, where students ask doubts (D-06; #94). Reading of D-06: one
// chat per subject, batch and track, shared by its students; women's chats are
// seen only by women students and staff with `women_track.view`. Ustads answer.
// Answers are academic content: only ustads write them (AGENTS.md hard rule 1).
//   GET  /v1/me/chats                       -> MyChats
//   GET  /v1/chats/{chatId}/messages?before=&limit= -> MessagePage (newest first)
//   POST /v1/chats/{chatId}/voice-uploads   StartVoiceUploadRequest -> FileUpload (201)
//   POST /v1/chats/{chatId}/messages        PostMessageRequest -> ChatMessage (201)
//        students `doubt.ask`, only inside the chat's doubt hours (409
//        OUTSIDE_DOUBT_HOURS, D-29); staff `doubt.answer` for the subject, any time
//   PUT  /v1/me/chats/{chatId}/read         MarkReadRequest -> 204
//   GET  /v1/admin/chats?subjectId=&track=&waiting= -> AdminChatPage (doubt.answer)
//   GET  /v1/admin/chats/{chatId}/messages  -> MessagePage (with students' names)
//   PUT  /v1/admin/chats/{chatId}/messages/{messageId}/hidden HideMessageRequest
//        -> ChatMessage (doubt.answer)
//   PUT  /v1/admin/chats/{chatId}/doubt-hours DoubtHours -> ChatRef
//        (curriculum.manage for the course)
//
// TODO(lead), listed in the pull request:
//   1. When lessons open: one by one on the batch's weekly timetable (built here;
//      the academic team gives the timetable), or all at once?
//   2. In a shared subject chat, do students see each other's names? Until the
//      lead decides, other students show as "Student" (author name null).
//   3. Do enrolled students also get chats for the free courses (V12 lists four
//      ustads), and do those chats have a batch? Built here: yes, without a batch.
//   4. Doubt hours: DECIDED (decision log D-29). Students ask only in a daily
//      window, e.g. 9.00 to 10.00 PM India time. Still to confirm: is the window
//      set per subject chat (built here) or one for all, and may the ustad answer
//      outside it (built here: yes; only students' questions are limited)?
// ---------------------------------------------------------------------------

/** Length of the free preview of lesson 1, in seconds (V12: 3 minutes). */
export const PREVIEW_SECONDS = 180;
/** A voice doubt is at most one minute (V12). */
export const VOICE_MAX_SECONDS = 60;
export const MESSAGE_MAX = 2000;
export const HIDE_REASON_MAX = 500;
export const SCHEDULE_DAYS_MAX = 60;

// ---- Lessons --------------------------------------------------------------

export const LessonKind = z.enum(['teaching', 'revision', 'special']);
export type LessonKind = z.infer<typeof LessonKind>;

/** A lesson by itself. Titles are copied from the academic team's lists, never written by us. */
export const LessonRef = z.object({
  id: z.uuid(),
  subjectId: z.uuid(),
  /** 1, 2, 3 … within the subject. */
  number: z.int().positive(),
  kind: LessonKind,
  /** In the request's language (ml or en); null until the academic team gives it. */
  title: z.string().nullable(),
  /** The kitab's own Arabic heading, shown right to left; null when there is none. */
  titleAr: z.string().nullable(),
});
export type LessonRef = z.infer<typeof LessonRef>;

/**
 * What the caller may do with a lesson:
 * - open: play all of it;
 * - preview: only the PREVIEW_SECONDS clip (guests, or not enrolled);
 * - scheduled: paid for, but it opens later (`opensAt`);
 * - locked: not paid for (enrol or renew), or not published yet.
 */
export const LessonAccess = z.enum(['open', 'preview', 'scheduled', 'locked']);
export type LessonAccess = z.infer<typeof LessonAccess>;

/** Why a lesson is locked, so the screen shows the right button (V12 sheets). */
export const LockReason = z.enum(['sign_in', 'enrol', 'renew', 'not_published']);
export type LockReason = z.infer<typeof LockReason>;

/** Where a student stopped in a lesson. Only ever their own. */
export const Progress = z.object({
  positionSeconds: z.int().nonnegative(),
  /** Marked done by the student, or 90% played. */
  watched: z.boolean(),
  updatedAt: z.iso.datetime(),
});
export type Progress = z.infer<typeof Progress>;

/** A lesson in a list, as the caller sees it. */
export const LessonSummary = LessonRef.extend({
  access: LessonAccess,
  /** Set when access is "locked". */
  lockReason: LockReason.nullable(),
  /** When it opens for the caller's batch (UTC); null for free courses and when unscheduled. */
  opensAt: z.iso.datetime().nullable(),
  durationSeconds: z.int().positive().nullable(),
  /** The kinds of recording ready to play: a lesson can have video, audio or both. */
  formats: z.array(CourseFormat),
  hasNotes: z.boolean(),
  /** Null for guests and lessons never started. */
  progress: Progress.nullable(),
});
export type LessonSummary = z.infer<typeof LessonSummary>;

export const SubjectLessons = z.object({
  subject: SubjectOption,
  lessons: z.array(LessonSummary),
});
export type SubjectLessons = z.infer<typeof SubjectLessons>;

/** GET /v1/courses/{code}/lessons: every subject of the course and its lessons. */
export const CourseLessons = z.object({
  course: CourseRef,
  subjects: z.array(SubjectLessons),
});
export type CourseLessons = z.infer<typeof CourseLessons>;

/** How to play: a short-lived signed address. Never stored; ask again when it expires. */
export const Playback = z.object({
  format: CourseFormat,
  /** HLS manifest for video, an audio file for audio, with the signed token in it. */
  url: z.url(),
  expiresAt: z.iso.datetime(),
  durationSeconds: z.int().positive(),
  /** True when this is the preview clip, not the whole lesson. */
  isPreview: z.boolean(),
});
export type Playback = z.infer<typeof Playback>;

/** A file to download for a short while, such as a lesson's PDF notes. */
export const SignedFile = z.object({ url: z.url(), expiresAt: z.iso.datetime() });
export type SignedFile = z.infer<typeof SignedFile>;

/** GET /v1/lessons/{lessonId}: the player screen. */
export const LessonDetail = z.object({
  course: CourseRef,
  subject: SubjectOption,
  lesson: LessonSummary,
  /** One per ready format the caller may play; empty when scheduled or locked. */
  playback: z.array(Playback),
  /** Null when the caller may not open the lesson, or it has no notes. */
  notes: SignedFile.nullable(),
  previous: LessonRef.nullable(),
  next: LessonRef.nullable(),
});
export type LessonDetail = z.infer<typeof LessonDetail>;

/** PUT /v1/me/lessons/{lessonId}/progress. Players send it every 15 seconds at most. */
export const SaveProgressRequest = z.object({
  positionSeconds: z
    .int({ error: requiredOrInvalid })
    .nonnegative()
    .max(24 * 60 * 60),
  /** True when the student taps "Mark done". Omitted: the API decides from the position. */
  watched: z.boolean().optional(),
});
export type SaveProgressRequest = z.infer<typeof SaveProgressRequest>;

// ---- My learning (home and Classes tabs) ------------------------------------

export const LearningSubject = z.object({
  subject: SubjectOption,
  lessonCount: z.int().nonnegative(),
  openCount: z.int().nonnegative(),
  watchedCount: z.int().nonnegative(),
  /** The next lesson to play: the first open one not watched; null when none. */
  next: LessonRef.nullable(),
});
export type LearningSubject = z.infer<typeof LearningSubject>;

export const LearningCourse = z.object({
  course: CourseRef,
  isFree: z.boolean(),
  /** The student's place; null for a free course (no enrolment needed). */
  enrolmentId: z.uuid().nullable(),
  batch: BatchRef.nullable(),
  access: AccessStatus.nullable(),
  accessUntil: z.iso.datetime().nullable(),
  /** Only the subjects in the student's package. */
  subjects: z.array(LearningSubject),
});
export type LearningCourse = z.infer<typeof LearningCourse>;

/** GET /v1/me/learning */
export const MyLearning = z.object({
  /** Active and ended places first, then the free courses. */
  courses: z.array(LearningCourse),
  /** "Continue watching": the lesson last played and not finished; null when none. */
  resume: z
    .object({ course: CourseRef, lesson: LessonRef, positionSeconds: z.int().nonnegative() })
    .nullable(),
});
export type MyLearning = z.infer<typeof MyLearning>;

/** GET /v1/me/schedule: lessons opening for the student's batches, soonest first. */
export const MySchedule = z.object({
  items: z.array(
    z.object({
      course: CourseRef,
      subject: SubjectOption,
      lesson: LessonRef,
      opensAt: z.iso.datetime(),
    }),
  ),
});
export type MySchedule = z.infer<typeof MySchedule>;

// ---- Staff: recordings, notes, publishing, schedule ----------------------------

/** One uploaded recording. "ready" is set only by the video service's verified webhook. */
export const RecordingStatus = z.enum(['uploading', 'processing', 'ready', 'failed']);
export type RecordingStatus = z.infer<typeof RecordingStatus>;

export const Recording = z.object({
  id: z.uuid(),
  format: CourseFormat,
  status: RecordingStatus,
  durationSeconds: z.int().positive().nullable(),
  createdAt: z.iso.datetime(),
  readyAt: z.iso.datetime().nullable(),
});
export type Recording = z.infer<typeof Recording>;

export const AdminLesson = LessonRef.extend({
  /** The newest recording of each format; null when none was uploaded. */
  video: Recording.nullable(),
  audio: Recording.nullable(),
  hasNotes: z.boolean(),
  publishedAt: z.iso.datetime().nullable(),
});
export type AdminLesson = z.infer<typeof AdminLesson>;

export const AdminLessonList = z.object({ subject: SubjectOption, items: z.array(AdminLesson) });
export type AdminLessonList = z.infer<typeof AdminLessonList>;

/** The largest lesson file accepted: 5 GB. */
export const RECORDING_MAX_BYTES = 5 * 1024 ** 3;

export const StartRecordingRequest = z.object({
  format: CourseFormat,
  sizeBytes: z.int({ error: requiredOrInvalid }).positive().max(RECORDING_MAX_BYTES),
  /** Roughly how long it is, so the video service reserves no more than needed. */
  durationSeconds: z
    .int({ error: requiredOrInvalid })
    .positive()
    .max(6 * 60 * 60),
});
export type StartRecordingRequest = z.infer<typeof StartRecordingRequest>;

/** Where the browser sends a file, once. Nothing secret is in it beyond its short life. */
export const FileUpload = z.object({
  uploadId: z.uuid(),
  url: z.url(),
  /**
   * "tus": a resumable upload to the video service. "post": a multipart form to
   * our storage, with every entry of `fields` first and then the file as `file`.
   */
  protocol: z.enum(['tus', 'post']),
  /** Empty for "tus". */
  fields: z.record(z.string(), z.string()),
  expiresAt: z.iso.datetime(),
});
export type FileUpload = z.infer<typeof FileUpload>;

export const RecordingUpload = z.object({ recording: Recording, upload: FileUpload });
export type RecordingUpload = z.infer<typeof RecordingUpload>;

/** Lesson notes are a PDF from the academic team, at most 20 MB. */
export const StartNotesUploadRequest = z.object({
  sizeBytes: z
    .int({ error: requiredOrInvalid })
    .positive()
    .max(20 * 1024 ** 2),
  contentType: z.literal('application/pdf', { error: requiredOrInvalid }),
});
export type StartNotesUploadRequest = z.infer<typeof StartNotesUploadRequest>;

/** Publishing needs a ready recording; unpublishing hides the lesson from students again. */
export const PublishLessonRequest = z.object({
  published: z.boolean({ error: requiredOrInvalid }),
});
export type PublishLessonRequest = z.infer<typeof PublishLessonRequest>;

/** When one lesson opens for one batch. */
export const BatchLesson = z.object({
  lesson: LessonRef,
  opensAt: z.iso.datetime(),
});
export type BatchLesson = z.infer<typeof BatchLesson>;

export const BatchSchedule = z.object({ batch: BatchRef, items: z.array(BatchLesson) });
export type BatchSchedule = z.infer<typeof BatchSchedule>;

/** Replaces the batch's whole schedule. A lesson left out has no date (it stays closed). */
export const SaveScheduleRequest = z.object({
  items: z
    .array(
      z.object({
        lessonId: z.uuid({ error: requiredOrInvalid }),
        opensAt: z.iso.datetime({ error: requiredOrInvalid }),
      }),
    )
    .max(500)
    .refine((items) => new Set(items.map((item) => item.lessonId)).size === items.length, {
      error: FieldErrorCode.invalid,
    }),
});
export type SaveScheduleRequest = z.infer<typeof SaveScheduleRequest>;

// ---- Subject chats (doubts) ----------------------------------------------------

/** A time of day in India time (Asia/Kolkata, no daylight saving), "HH:MM", 24-hour. */
export const TimeOfDay = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export type TimeOfDay = z.infer<typeof TimeOfDay>;

/**
 * Doubt hours (D-29): the daily window when students may ask, e.g. 21:00 to
 * 22:00. Staff set it; `closes` after `opens`, both on the same day.
 */
export const DoubtHours = z
  .object({ opens: TimeOfDay, closes: TimeOfDay })
  .refine(({ opens, closes }) => closes > opens, {
    path: ['closes'],
    error: FieldErrorCode.invalid,
  });
export type DoubtHours = z.infer<typeof DoubtHours>;

export const ChatRef = z.object({
  id: z.uuid(),
  course: CourseRef,
  subject: SubjectOption,
  track: Track,
  /** Null for a free course's chat. */
  batch: BatchRef.nullable(),
  /** When students may ask. Null until staff set the hours: then asking is closed. */
  doubtHours: DoubtHours.nullable(),
  /** Whether students may ask right now (the API decides, by India time). */
  isOpenNow: z.boolean(),
});
export type ChatRef = z.infer<typeof ChatRef>;

export const MessageAuthor = z.object({
  role: z.enum(['student', 'ustad']),
  /**
   * The ustad's display name, and the student's own name on their messages.
   * Other students' names are null for students (TODO(lead) 2); staff see them.
   */
  name: z.string().nullable(),
  /** Only in staff answers, so staff can open the student. */
  userId: z.uuid().nullable(),
});
export type MessageAuthor = z.infer<typeof MessageAuthor>;

export const ChatMessage = z
  .object({
    id: z.uuid(),
    chatId: z.uuid(),
    author: MessageAuthor,
    /** True on the caller's own messages. */
    mine: z.boolean(),
    body: z.string().nullable(),
    voice: z
      .object({
        url: z.url(),
        expiresAt: z.iso.datetime(),
        durationSeconds: z.int().positive().max(VOICE_MAX_SECONDS),
      })
      .nullable(),
    /** The lesson the doubt is about, when the student asked from the player. */
    lesson: LessonRef.nullable(),
    replyToId: z.uuid().nullable(),
    /** Hidden by staff: students no longer see it; staff see it with this flag. */
    hidden: z.boolean(),
    createdAt: z.iso.datetime(),
  })
  .refine((message) => message.hidden || (message.body === null) !== (message.voice === null), {
    error: 'A message has text or a voice recording, not both',
    path: ['body'],
  });
export type ChatMessage = z.infer<typeof ChatMessage>;

export const MessagePage = z.object({
  items: z.array(ChatMessage),
  /** Pass as `before` for older messages; null at the start of the chat. */
  nextCursor: z.uuid().nullable(),
});
export type MessagePage = z.infer<typeof MessagePage>;

export const StartVoiceUploadRequest = z.object({
  sizeBytes: z
    .int({ error: requiredOrInvalid })
    .positive()
    .max(2 * 1024 ** 2),
  contentType: z.enum(['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/aac'], {
    error: requiredOrInvalid,
  }),
});
export type StartVoiceUploadRequest = z.infer<typeof StartVoiceUploadRequest>;

/** Text, or a voice recording uploaded first with /voice-uploads. */
export const PostMessageRequest = z
  .object({
    body: requiredText(MESSAGE_MAX).optional(),
    voice: z
      .object({
        uploadId: z.uuid({ error: requiredOrInvalid }),
        durationSeconds: z.int({ error: requiredOrInvalid }).positive().max(VOICE_MAX_SECONDS),
      })
      .optional(),
    lessonId: z.uuid().optional(),
    replyToId: z.uuid().optional(),
  })
  .refine((message) => (message.body === undefined) !== (message.voice === undefined), {
    error: FieldErrorCode.required,
    path: ['body'],
  });
export type PostMessageRequest = z.infer<typeof PostMessageRequest>;

export const MarkReadRequest = z.object({
  lastReadMessageId: z.uuid({ error: requiredOrInvalid }),
});
export type MarkReadRequest = z.infer<typeof MarkReadRequest>;

export const MyChats = z.object({
  items: z.array(
    z.object({
      chat: ChatRef,
      /** The ustad who answers in it; null until staff give one. */
      ustadName: z.string().nullable(),
      lastMessage: ChatMessage.nullable(),
      unread: z.int().nonnegative(),
    }),
  ),
});
export type MyChats = z.infer<typeof MyChats>;

export const AdminChatPage = z.object({
  items: z.array(
    z.object({
      chat: ChatRef,
      lastMessage: ChatMessage.nullable(),
      /** The oldest student message after the last ustad answer; null when all are answered. */
      waitingSince: z.iso.datetime().nullable(),
    }),
  ),
  nextCursor: z.uuid().nullable(),
});
export type AdminChatPage = z.infer<typeof AdminChatPage>;

export const HideMessageRequest = z.object({
  hidden: z.boolean({ error: requiredOrInvalid }),
  reason: requiredText(HIDE_REASON_MAX),
});
export type HideMessageRequest = z.infer<typeof HideMessageRequest>;

// ---- Errors -----------------------------------------------------------------

export const LearningProblemCode = {
  /** 404: no such lesson, or not in this course. */
  lessonNotFound: 'LESSON_NOT_FOUND',
  /** 409: publishing a lesson with no ready recording. */
  recordingNotReady: 'RECORDING_NOT_READY',
  /** 400: a schedule names a lesson that is not in the batch's course. */
  scheduleLessonNotInCourse: 'SCHEDULE_LESSON_NOT_IN_COURSE',
  /** 404: no such chat, or not one the caller may see (the women's-track rule answers 404). */
  chatNotFound: 'CHAT_NOT_FOUND',
  /** 400: the voice upload is missing, not finished, or someone else's. */
  voiceNotUploaded: 'VOICE_NOT_UPLOADED',
  /** 409: a student asked outside the chat's doubt hours (D-29). */
  outsideDoubtHours: 'OUTSIDE_DOUBT_HOURS',
  /** 429: too many messages in a short time. */
  tooManyMessages: 'TOO_MANY_MESSAGES',
} as const;
export type LearningProblemCode = (typeof LearningProblemCode)[keyof typeof LearningProblemCode];
