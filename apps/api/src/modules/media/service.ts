import type {
  AdminLesson,
  AdminLessonList,
  Recording,
  RecordingUpload,
  StartRecordingRequest,
} from '@suffa/contracts/learning';
import { type Db, newId } from '@suffa/db';
import { recordAudit } from '../../core/audit';
import { ApiProblem, CoreCode } from '../../core/errors';
import type { Locale } from '../../core/locale';
import { can, type RequestUser } from '../../core/permissions';
import type { VideoProvider } from '../../providers/video';
import { getLesson, getSubjectLessons } from '../courses';
import type { RecordingReady } from './events';
import {
  findLessonMedia,
  findRecordings,
  finishRecording,
  insertRecording,
  type RecordingRow,
} from './repository';
import { LearningProblemCode } from './schemas';

export type MediaDeps = {
  db: Db;
  video: VideoProvider;
  /** Tells other modules (app.events.emit('recording.ready', …)). */
  onReady: (event: RecordingReady) => void;
};

/**
 * An upload that has not arrived this long after it started is marked failed:
 * its upload link lived one hour, so it can never arrive now.
 */
const UPLOAD_GIVE_UP_MS = 2 * 60 * 60 * 1000;

/**
 * Staff: a subject's lessons with their newest recordings, publication and notes
 * (the staff panel's lesson list). Needs `media.upload` for the subject.
 * Recordings still uploading are checked with the video provider first, so the
 * list shows "ready" as soon as the file is really there (never the browser's word).
 */
export async function listSubjectLessons(
  deps: MediaDeps,
  staff: RequestUser | null,
  subjectId: string,
  locale: Locale,
  now: Date = new Date(),
): Promise<AdminLessonList> {
  can(staff, 'media.upload', { subjectId });
  const found = await getSubjectLessons(deps.db, subjectId, locale);
  if (!found) throw ApiProblem.notFound('No such subject.');
  const lessonIds = found.lessons.map((lesson) => lesson.id);
  const [rows, media] = await Promise.all([
    findRecordings(deps.db, lessonIds),
    findLessonMedia(deps.db, lessonIds),
  ]);
  const recordings = await Promise.all(rows.map((row) => reconcile(deps, row, now)));
  const mediaOf = new Map(media.map((row) => [row.lessonId, row]));

  const items: AdminLesson[] = found.lessons.map((lesson) => {
    const mine = recordings.filter((row) => row.lessonId === lesson.id);
    const newest = (format: 'video' | 'audio') => {
      const row = mine.find((r) => r.format === format);
      return row ? toRecording(row) : null;
    };
    const extra = mediaOf.get(lesson.id);
    return {
      ...lesson,
      video: newest('video'),
      audio: newest('audio'),
      hasNotes: Boolean(extra?.notesKey),
      publishedAt: extra?.publishedAt?.toISOString() ?? null,
    };
  });
  return { subject: found.subject, items };
}

/**
 * Staff: start uploading a lesson's video or audio. Returns where the browser
 * sends the file; the recording stays "uploading" until the provider has it.
 * Needs `media.upload` for the lesson's subject; written to the audit log.
 */
export async function startRecording(
  deps: MediaDeps,
  staff: RequestUser | null,
  lessonId: string,
  input: StartRecordingRequest,
  context: { ip: string | null; locale: Locale },
): Promise<RecordingUpload> {
  // Someone who may upload nowhere learns nothing about lessons: 401 or 403 first.
  if (!staff) throw ApiProblem.unauthenticated();
  if (!staff.grants.some((grant) => grant.permission === 'media.upload')) {
    throw ApiProblem.forbidden();
  }
  const lesson = await getLesson(deps.db, lessonId, context.locale);
  if (!lesson) {
    throw new ApiProblem({
      status: 404,
      code: LearningProblemCode.lessonNotFound,
      title: 'Lesson not found',
    });
  }
  can(staff, 'media.upload', { subjectId: lesson.subjectId });
  if (input.sizeBytes > deps.video.maxBytes) {
    throw new ApiProblem({
      status: 400,
      code: CoreCode.validationFailed,
      title: 'Some fields are not valid',
      detail: `This video service takes files up to ${Math.floor(deps.video.maxBytes / 1024 ** 2)} MB.`,
      errors: [{ field: 'sizeBytes', code: 'invalid' }],
    });
  }

  const recordingId = newId();
  const { ref, upload } = await deps.video.createUpload({
    recordingId,
    format: input.format,
    sizeBytes: input.sizeBytes,
  });
  const row = await deps.db.transaction(async (tx) => {
    const saved = await insertRecording(tx, {
      id: recordingId,
      lessonId: lesson.id,
      format: input.format,
      provider: deps.video.name,
      providerRef: ref,
      sizeBytes: input.sizeBytes,
      durationSeconds: input.durationSeconds,
      uploadedBy: staff.id,
    });
    await recordAudit(tx, {
      actorUserId: staff.id,
      action: 'recording.upload_started',
      entityType: 'recording',
      entityId: saved.id,
      ip: context.ip,
      meta: { lessonId: lesson.id, format: input.format, sizeBytes: input.sizeBytes },
    });
    return saved;
  });
  return { recording: toRecording(row), upload: { uploadId: row.id, ...upload } };
}

/** Asks the provider about a recording that is still uploading, and saves what it says. */
async function reconcile(deps: MediaDeps, row: RecordingRow, now: Date): Promise<RecordingRow> {
  if (row.status !== 'uploading' || row.provider !== deps.video.name) return row;
  const { state } = await deps.video.checkState(row.providerRef, row.format as 'video' | 'audio');
  const tooOld = now.getTime() - row.createdAt.getTime() > UPLOAD_GIVE_UP_MS;
  if (state === 'waiting' && !tooOld) return row;
  const outcome =
    state === 'ready' ? { status: 'ready' as const, readyAt: now } : { status: 'failed' as const };
  const updated = await finishRecording(deps.db, row.id, outcome);
  if (!updated) return row;
  if (updated.status === 'ready') {
    deps.onReady({
      recordingId: updated.id,
      lessonId: updated.lessonId,
      format: updated.format as 'video' | 'audio',
    });
  }
  return updated;
}

function toRecording(row: RecordingRow): Recording {
  return {
    id: row.id,
    format: row.format as Recording['format'],
    status: row.status as Recording['status'],
    durationSeconds: row.durationSeconds,
    createdAt: row.createdAt.toISOString(),
    readyAt: row.readyAt?.toISOString() ?? null,
  };
}
