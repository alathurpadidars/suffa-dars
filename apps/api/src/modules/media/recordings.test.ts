import { AdminLessonList, RecordingUpload } from '@suffa/contracts/learning';
import { Problem } from '@suffa/contracts/problem';
import { schema } from '@suffa/db';
import { asc, eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildTestApp, signedInAs } from '../../../test/helpers';
import type { App } from '../../app';
import { createMemoryVideo } from '../../providers/video';

const { auditLogs, lessons, recordings, subjects } = schema;

let app: App;
let db: Awaited<ReturnType<typeof createTestDatabase>>['db'];
let close: () => Promise<void>;
let video: ReturnType<typeof createMemoryVideo>;
let subjectId: string;
let lessonId: string;

beforeEach(async () => {
  const database = await createTestDatabase();
  db = database.db;
  close = database.close;
  video = createMemoryVideo(10 * 1024 * 1024);
  app = await buildTestApp({ db, video });
  const [fiqh] = await db.select().from(subjects).where(eq(subjects.code, 'FIQH'));
  subjectId = fiqh?.id as string;
  const [first] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.subjectId, subjectId))
    .orderBy(asc(lessons.number))
    .limit(1);
  lessonId = first?.id as string;
});
afterEach(async () => {
  vi.useRealTimers();
  await app.close();
  await close();
});

const list = (who: string | null) =>
  app.inject({
    method: 'GET',
    url: `/v1/admin/subjects/${subjectId}/lessons`,
    headers: who ? signedInAs(who) : {},
  });

const start = (who: string | null, payload: Record<string, unknown>, id = lessonId) =>
  app.inject({
    method: 'POST',
    url: `/v1/admin/lessons/${id}/recordings`,
    headers: who ? signedInAs(who) : {},
    payload,
  });

const VIDEO = { format: 'video', sizeBytes: 5 * 1024 * 1024, durationSeconds: 1800 };
const UNKNOWN = '0190f3c2-7a1b-7c3d-8e4f-000000000999';

describe('GET /v1/admin/subjects/{subjectId}/lessons', () => {
  it('lists the lessons in order, none recorded or published yet', async () => {
    const res = await list('demo-teacher');
    expect(res.statusCode).toBe(200);
    const body = AdminLessonList.parse(res.json());
    expect(body.subject.id).toBe(subjectId);
    expect(body.items.length).toBeGreaterThan(0);
    expect(body.items.map((item) => item.number)).toEqual(
      [...body.items.map((item) => item.number)].sort((a, b) => a - b),
    );
    expect(body.items[0]).toMatchObject({
      video: null,
      audio: null,
      hasNotes: false,
      publishedAt: null,
    });
  });

  it('needs sign-in and media.upload; an unknown subject is 404', async () => {
    expect((await list(null)).statusCode).toBe(401);
    expect((await list('demo-support')).statusCode).toBe(403);
    expect((await list('demo-student-men')).statusCode).toBe(403);
    const res = await app.inject({
      method: 'GET',
      url: `/v1/admin/subjects/${UNKNOWN}/lessons`,
      headers: signedInAs('demo-teacher'),
    });
    expect(res.statusCode).toBe(404);
  });
});

describe('POST /v1/admin/lessons/{lessonId}/recordings', () => {
  it('starts an upload, and the recording is ready only once the provider has the file', async () => {
    const res = await start('demo-teacher', VIDEO);
    expect(res.statusCode).toBe(201);
    const { recording, upload } = RecordingUpload.parse(res.json());
    expect(recording).toMatchObject({ format: 'video', status: 'uploading', readyAt: null });
    expect(upload).toMatchObject({ uploadId: recording.id, protocol: 'post' });

    // The browser says nothing; the list asks the provider, which has nothing yet.
    let item = AdminLessonList.parse((await list('demo-teacher')).json()).items[0];
    expect(item?.video?.status).toBe('uploading');

    const [ref] = video.refs();
    video.finish(ref as string);
    item = AdminLessonList.parse((await list('demo-teacher')).json()).items[0];
    expect(item?.video).toMatchObject({ id: recording.id, status: 'ready' });
    expect(item?.video?.readyAt).not.toBeNull();

    const audit = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, 'recording.upload_started'));
    expect(audit).toHaveLength(1);
    expect(audit[0]?.entityId).toBe(recording.id);
  });

  it('marks an upload failed when the provider says so, or when it never arrives', async () => {
    const first = RecordingUpload.parse((await start('demo-teacher', VIDEO)).json());
    video.fail(video.refs()[0] as string);
    const audio = RecordingUpload.parse(
      (await start('demo-teacher', { ...VIDEO, format: 'audio' })).json(),
    );
    let item = AdminLessonList.parse((await list('demo-teacher')).json()).items[0];
    expect(item?.video).toMatchObject({ id: first.recording.id, status: 'failed' });
    expect(item?.audio?.status).toBe('uploading');

    // Three hours later the audio upload link is long gone: failed.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 3 * 60 * 60 * 1000);
    item = AdminLessonList.parse((await list('demo-teacher')).json()).items[0];
    expect(item?.audio).toMatchObject({ id: audio.recording.id, status: 'failed' });
  });

  it('refuses a file bigger than the provider takes, and saves nothing', async () => {
    const res = await start('demo-teacher', { ...VIDEO, sizeBytes: 20 * 1024 * 1024 });
    expect(res.statusCode).toBe(400);
    expect(Problem.parse(res.json()).errors).toEqual([{ field: 'sizeBytes', code: 'invalid' }]);
    expect(await db.select().from(recordings)).toHaveLength(0);
  });

  it('needs sign-in and media.upload, and answers 404 for an unknown lesson', async () => {
    expect((await start(null, VIDEO)).statusCode).toBe(401);
    expect((await start('demo-support', VIDEO)).statusCode).toBe(403);
    // Without the permission, an unknown lesson is still 403: nothing is told.
    expect((await start('demo-support', VIDEO, UNKNOWN)).statusCode).toBe(403);
    const res = await start('demo-teacher', VIDEO, UNKNOWN);
    expect(res.statusCode).toBe(404);
    expect(Problem.parse(res.json()).code).toBe('LESSON_NOT_FOUND');
  });

  it('checks the request', async () => {
    const res = await start('demo-teacher', { format: 'film', sizeBytes: 0 });
    expect(res.statusCode).toBe(400);
  });
});
