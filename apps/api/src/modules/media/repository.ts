import { type Db, schema } from '@suffa/db';
import { and, desc, eq, inArray } from '@suffa/db/orm';

// Queries only the media module's own tables (README.md). Lessons and subjects
// come from the courses module's service functions.

const { recordings, lessonMedia } = schema;

export type RecordingRow = typeof recordings.$inferSelect;
export type LessonMediaRow = typeof lessonMedia.$inferSelect;

/** Every recording of these lessons, newest first. */
export async function findRecordings(db: Db, lessonIds: readonly string[]) {
  if (lessonIds.length === 0) return [];
  return db
    .select()
    .from(recordings)
    .where(inArray(recordings.lessonId, [...lessonIds]))
    .orderBy(desc(recordings.createdAt), desc(recordings.id));
}

export async function findLessonMedia(db: Db, lessonIds: readonly string[]) {
  if (lessonIds.length === 0) return [];
  return db
    .select()
    .from(lessonMedia)
    .where(inArray(lessonMedia.lessonId, [...lessonIds]));
}

export async function insertRecording(
  db: Db,
  values: Omit<typeof recordings.$inferInsert, 'status' | 'readyAt'>,
): Promise<RecordingRow> {
  const [row] = await db.insert(recordings).values(values).returning();
  if (!row) throw new Error('Recording was not saved');
  return row;
}

/** Moves an uploading recording on; null when it was no longer uploading (someone else did it). */
export async function finishRecording(
  db: Db,
  id: string,
  outcome: { status: 'ready'; readyAt: Date } | { status: 'failed' },
): Promise<RecordingRow | null> {
  const [row] = await db
    .update(recordings)
    .set(outcome.status === 'ready' ? outcome : { status: 'failed', readyAt: null })
    .where(and(eq(recordings.id, id), eq(recordings.status, 'uploading')))
    .returning();
  return row ?? null;
}
