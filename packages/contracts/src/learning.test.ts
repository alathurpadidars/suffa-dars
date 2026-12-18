import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import {
  ChatMessage,
  DoubtHours,
  LessonDetail,
  PostMessageRequest,
  SaveProgressRequest,
  SaveScheduleRequest,
  StartNotesUploadRequest,
  StartRecordingRequest,
  VOICE_MAX_SECONDS,
} from './learning';
import { fieldErrorsFromIssues } from './problem';

// Made-up ids: never real data (AGENTS.md rule 3). No lesson titles are written
// here: titles come only from the academic team (rule 1).
const ID = (n: number) => `0190f3c2-7a1b-7c3d-8e4f-${String(n).padStart(12, '0')}`;
const AT = '2027-02-08T15:00:00Z';

function errorsOf(schema: z.ZodType, input: unknown) {
  const result = schema.safeParse(input);
  return result.success ? [] : fieldErrorsFromIssues(result.error.issues);
}

const lesson = {
  id: ID(1),
  subjectId: ID(2),
  number: 1,
  kind: 'teaching',
  title: null,
  titleAr: null,
};

describe('LessonDetail', () => {
  it('answers a locked lesson with no playback, so the screen can say why', () => {
    const detail = LessonDetail.parse({
      course: { id: ID(3), code: 'men', title: "Men's course" },
      subject: { id: ID(2), code: 'FIQH', title: 'Fiqh' },
      lesson: {
        ...lesson,
        access: 'locked',
        lockReason: 'enrol',
        opensAt: null,
        durationSeconds: 1500,
        formats: ['video', 'audio'],
        hasNotes: true,
        progress: null,
      },
      playback: [],
      notes: null,
      previous: null,
      next: { ...lesson, id: ID(4), number: 2 },
    });
    expect(detail.playback).toEqual([]);
  });
});

describe('SaveProgressRequest', () => {
  it('takes whole seconds only', () => {
    expect(errorsOf(SaveProgressRequest, { positionSeconds: 95 })).toEqual([]);
    expect(errorsOf(SaveProgressRequest, { positionSeconds: 9.5 })).toEqual([
      { field: 'positionSeconds', code: 'invalid' },
    ]);
    expect(errorsOf(SaveProgressRequest, {})).toEqual([
      { field: 'positionSeconds', code: 'required' },
    ]);
  });
});

describe('staff uploads', () => {
  it('refuses a recording over 5 GB and notes that are not a PDF', () => {
    const big = { format: 'video', sizeBytes: 6 * 1024 ** 3, durationSeconds: 1500 };
    expect(errorsOf(StartRecordingRequest, big).map((e) => e.field)).toEqual(['sizeBytes']);
    expect(
      errorsOf(StartNotesUploadRequest, { sizeBytes: 1000, contentType: 'text/html' }),
    ).toEqual([{ field: 'contentType', code: 'invalid' }]);
  });
});

describe('SaveScheduleRequest', () => {
  it('refuses the same lesson twice', () => {
    const item = { lessonId: ID(1), opensAt: AT };
    expect(errorsOf(SaveScheduleRequest, { items: [item] })).toEqual([]);
    expect(errorsOf(SaveScheduleRequest, { items: [item, item] })).toEqual([
      { field: 'items', code: 'invalid' },
    ]);
  });
});

describe('PostMessageRequest', () => {
  it('takes text or a voice recording, not both and not neither', () => {
    const voice = { uploadId: ID(5), durationSeconds: 20 };
    expect(errorsOf(PostMessageRequest, { body: 'A question' })).toEqual([]);
    expect(errorsOf(PostMessageRequest, { voice })).toEqual([]);
    expect(errorsOf(PostMessageRequest, {})).toEqual([{ field: 'body', code: 'required' }]);
    expect(errorsOf(PostMessageRequest, { body: 'A question', voice })).toEqual([
      { field: 'body', code: 'required' },
    ]);
    expect(errorsOf(PostMessageRequest, { body: '   ' })).toEqual([
      { field: 'body', code: 'required' },
    ]);
  });

  it('keeps a voice doubt to one minute', () => {
    const voice = { uploadId: ID(5), durationSeconds: VOICE_MAX_SECONDS + 1 };
    expect(errorsOf(PostMessageRequest, { voice })).toEqual([
      { field: 'voice.durationSeconds', code: 'invalid' },
    ]);
  });
});

describe('ChatMessage', () => {
  const message = {
    id: ID(6),
    chatId: ID(7),
    author: { role: 'student', name: null, userId: null },
    mine: false,
    body: 'A question',
    voice: null,
    lesson: null,
    replyToId: null,
    hidden: false,
    createdAt: AT,
  };

  it('has text or voice; a hidden one may have neither', () => {
    expect(ChatMessage.safeParse(message).success).toBe(true);
    expect(ChatMessage.safeParse({ ...message, body: null }).success).toBe(false);
    expect(ChatMessage.safeParse({ ...message, body: null, hidden: true }).success).toBe(true);
  });
});

describe('DoubtHours (D-29)', () => {
  it('takes a window such as 9 to 10 PM', () => {
    expect(DoubtHours.parse({ opens: '21:00', closes: '22:00' })).toEqual({
      opens: '21:00',
      closes: '22:00',
    });
  });

  it('refuses a window that ends before it opens, or a time that is not HH:MM', () => {
    expect(errorsOf(DoubtHours, { opens: '22:00', closes: '21:00' })).toEqual([
      { field: 'closes', code: 'invalid' },
    ]);
    expect(DoubtHours.safeParse({ opens: '9:00', closes: '24:00' }).success).toBe(false);
  });
});
