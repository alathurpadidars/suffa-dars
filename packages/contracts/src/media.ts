import { z } from 'zod';
import { SubjectOption } from './curriculum';

// ---------------------------------------------------------------------------
// @deprecated for learning: replaced by ./learning (#90). Kept only until the
// website's sample screens move over; build nothing new on this file.
//
// Admin classes: a recorded video or audio lesson that staff prepare and publish.
//
// Owner: media module (seat B). Status: PROPOSED. The web admin preview uses it
// against a development mock until the API implements it (apps/web/README.md).
//
// Endpoints (proposed, all staff-only, errors as problem+json from ./problem):
//   GET  /v1/admin/classes               -> ListAdminClassesResponse (newest edit first)
//   GET  /v1/admin/classes/{classId}     -> AdminClass             (404 CLASS_NOT_FOUND)
//   POST /v1/admin/classes               SaveAdminClassRequest -> AdminClass (201)
//   PUT  /v1/admin/classes/{classId}     SaveAdminClassRequest -> AdminClass
//   GET  /v1/admin/subjects              -> ListSubjectOptionsResponse (./curriculum)
//
// Permissions the API checks (proposed): `class.edit` to create, edit and save
// drafts; `class.publish` to save with status "published" or to move a published
// class back to draft. The web hides buttons only as a courtesy; the API decides.
//
// Rules (the API enforces them; the web form uses the same schemas for fast feedback):
// - A draft needs only a title. Any other value that is filled in must be valid.
// - Publishing needs a title, a subject, an access level and a valid media reference.
// - Status and access are separate: a published class can be for enrolled students only.
// ---------------------------------------------------------------------------

export const ClassStatus = z.enum(['draft', 'published']);
export type ClassStatus = z.infer<typeof ClassStatus>;

export const MediaType = z.enum(['video', 'audio']);
export type MediaType = z.infer<typeof MediaType>;

/**
 * Who can watch a published class. "free": anyone with a SUFFA account (free sign-up,
 * open-questions D7); visitors see it listed and are asked to sign in. "enrolled": only
 * students with an active enrolment in a course that teaches the class's subject.
 */
export const AccessLevel = z.enum(['free', 'enrolled']);
export type AccessLevel = z.infer<typeof AccessLevel>;

/** Stable field error codes. Clients translate them; never show raw codes to users. */
export const ClassFieldErrorCode = {
  required: 'required',
  tooLong: 'too_long',
  invalid: 'invalid',
  invalidVideoRef: 'invalid_video_ref',
  invalidAudioRef: 'invalid_audio_ref',
  invalidImageRef: 'invalid_image_ref',
} as const;
export type ClassFieldErrorCode = (typeof ClassFieldErrorCode)[keyof typeof ClassFieldErrorCode];

export const CLASS_TITLE_MAX = 150;
export const REF_MAX = 300;

const VIDEO_REF = /^[0-9a-f]{32}$/i;
const STORAGE_KEY = /^[A-Za-z0-9][A-Za-z0-9/_.-]*$/;
const AUDIO_EXTENSIONS = ['mp3', 'm4a', 'aac', 'ogg', 'opus'] as const;
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'] as const;

function isStorageKey(value: string, extensions: readonly string[]): boolean {
  if (value.length > REF_MAX || !STORAGE_KEY.test(value)) return false;
  if (value.includes('..') || value.includes('//')) return false;
  const extension = value.slice(value.lastIndexOf('.') + 1).toLowerCase();
  return value.includes('.') && extensions.includes(extension);
}

/**
 * Video: a Cloudflare Stream video id (32 hexadecimal characters).
 * Audio: the key of an audio file in our storage bucket, e.g. `audio/fiqh/module-01.m4a`
 * (docs/15-media-and-production.md section 6). Both are assumptions for version 1,
 * until the media module's upload flow (MEDIA-01) returns references itself.
 */
export function isValidMediaRef(mediaType: MediaType, ref: string): boolean {
  return mediaType === 'video' ? VIDEO_REF.test(ref) : isStorageKey(ref, AUDIO_EXTENSIONS);
}

/** Thumbnail: the key of an image in our storage bucket, e.g. `images/classes/fiqh-01.webp`. */
export function isValidImageRef(ref: string): boolean {
  return isStorageKey(ref, IMAGE_EXTENSIONS);
}

/** Error message for a value that must be present: "required" when missing, else "invalid". */
const requiredOrInvalid = (issue: { input?: unknown }) =>
  issue.input == null ? ClassFieldErrorCode.required : ClassFieldErrorCode.invalid;

const Title = z
  .string({ error: requiredOrInvalid })
  .trim()
  .min(1, { error: ClassFieldErrorCode.required })
  .max(CLASS_TITLE_MAX, { error: ClassFieldErrorCode.tooLong });

const OptionalRef = z
  .string({ error: ClassFieldErrorCode.invalid })
  .trim()
  .min(1, { error: ClassFieldErrorCode.invalid })
  .max(REF_MAX, { error: ClassFieldErrorCode.tooLong })
  .nullable();

const RequiredRef = z
  .string({ error: requiredOrInvalid })
  .trim()
  .min(1, { error: ClassFieldErrorCode.required })
  .max(REF_MAX, { error: ClassFieldErrorCode.tooLong });

/** Fields an admin edits. Empty optional fields are sent as null, not "". */
const ClassFields = z.object({
  title: Title,
  subjectId: z.uuid({ error: ClassFieldErrorCode.invalid }).nullable(),
  mediaType: MediaType,
  mediaRef: OptionalRef,
  thumbnailRef: OptionalRef,
  accessLevel: AccessLevel.nullable(),
});

type RefFields = { mediaType?: unknown; mediaRef?: unknown; thumbnailRef?: unknown };

/** Checks reference formats. Runs even when other fields failed, so all errors show at once. */
function withReferenceChecks<T extends z.ZodType<RefFields>>(schema: T) {
  const always = { when: (payload: { value: unknown }) => typeof payload.value === 'object' };
  return schema
    .refine(
      (value) =>
        typeof value.mediaRef !== 'string' ||
        value.mediaRef === '' ||
        isValidMediaRef(value.mediaType === 'audio' ? 'audio' : 'video', value.mediaRef),
      {
        path: ['mediaRef'],
        error: (issue) =>
          (issue.input as RefFields | undefined)?.mediaType === 'audio'
            ? ClassFieldErrorCode.invalidAudioRef
            : ClassFieldErrorCode.invalidVideoRef,
        ...always,
      },
    )
    .refine(
      (value) =>
        typeof value.thumbnailRef !== 'string' ||
        value.thumbnailRef === '' ||
        isValidImageRef(value.thumbnailRef),
      { path: ['thumbnailRef'], error: ClassFieldErrorCode.invalidImageRef, ...always },
    );
}

/** Save as a draft: only the title is required. */
export const SaveDraftClassRequest = withReferenceChecks(
  ClassFields.extend({ status: z.literal('draft') }),
);

/** Save as published: everything a student needs must be present and valid. */
export const SavePublishedClassRequest = withReferenceChecks(
  ClassFields.extend({
    status: z.literal('published'),
    subjectId: z.uuid({ error: requiredOrInvalid }),
    mediaRef: RequiredRef,
    accessLevel: z.enum(AccessLevel.options, { error: requiredOrInvalid }),
  }),
);

/**
 * Body of POST and PUT /v1/admin/classes. `status` is the status the class should
 * have after saving: "Save draft" and "Move to draft" send "draft"; "Publish class"
 * and "Save changes" on a published class send "published".
 */
export const SaveAdminClassRequest = z.discriminatedUnion('status', [
  SaveDraftClassRequest,
  SavePublishedClassRequest,
]);
export type SaveAdminClassRequest = z.infer<typeof SaveAdminClassRequest>;

export const AdminClass = z.object({
  id: z.uuid(),
  title: z.string(),
  subject: SubjectOption.nullable(),
  mediaType: MediaType,
  mediaRef: z.string().nullable(),
  thumbnailRef: z.string().nullable(),
  accessLevel: AccessLevel.nullable(),
  status: ClassStatus,
  /** When the class was last published; null while it is a draft. UTC. */
  publishedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type AdminClass = z.infer<typeof AdminClass>;

export const ListAdminClassesResponse = z.object({
  items: z.array(AdminClass),
});
export type ListAdminClassesResponse = z.infer<typeof ListAdminClassesResponse>;

/** Problem codes the class endpoints return, besides VALIDATION_FAILED. */
export const ClassProblemCode = {
  notFound: 'CLASS_NOT_FOUND',
  subjectNotFound: 'SUBJECT_NOT_FOUND',
} as const;
