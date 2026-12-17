import { describe, expect, it } from 'vitest';
import { isValidImageRef, isValidMediaRef, SaveAdminClassRequest } from './media';
import { fieldErrorsFromIssues } from './problem';

const COURSE_ID = '0190f3c2-7a1b-7c3d-8e4f-123456789abc';
const VIDEO_ID = 'abcdef0123456789abcdef0123456789';

const empty = {
  title: 'Test class',
  subjectId: null,
  mediaType: 'video',
  mediaRef: null,
  thumbnailRef: null,
  accessLevel: null,
} as const;

function errorsOf(input: unknown) {
  const result = SaveAdminClassRequest.safeParse(input);
  return result.success ? [] : fieldErrorsFromIssues(result.error.issues);
}

describe('SaveAdminClassRequest: drafts', () => {
  it('accepts a draft with only a title', () => {
    expect(errorsOf({ ...empty, status: 'draft' })).toEqual([]);
  });

  it('rejects a draft without a title', () => {
    expect(errorsOf({ ...empty, status: 'draft', title: '   ' })).toEqual([
      { field: 'title', code: 'required' },
    ]);
  });

  it('rejects a draft whose filled-in media reference is malformed', () => {
    expect(errorsOf({ ...empty, status: 'draft', mediaRef: 'not-an-id' })).toEqual([
      { field: 'mediaRef', code: 'invalid_video_ref' },
    ]);
  });

  it('trims the title', () => {
    const result = SaveAdminClassRequest.parse({ ...empty, status: 'draft', title: '  Hello  ' });
    expect(result.title).toBe('Hello');
  });
});

describe('SaveAdminClassRequest: publishing', () => {
  const complete = {
    ...empty,
    status: 'published',
    subjectId: COURSE_ID,
    mediaRef: VIDEO_ID,
    accessLevel: 'enrolled',
  } as const;

  it('publishes a complete class restricted to enrolled students', () => {
    const result = SaveAdminClassRequest.parse(complete);
    expect(result.status).toBe('published');
    expect(result.accessLevel).toBe('enrolled');
  });

  it('cannot publish a class without media', () => {
    expect(errorsOf({ ...complete, mediaRef: null })).toEqual([
      { field: 'mediaRef', code: 'required' },
    ]);
  });

  it('reports every missing field at once', () => {
    expect(errorsOf({ ...empty, status: 'published', mediaRef: 'bad' })).toEqual([
      { field: 'subjectId', code: 'required' },
      { field: 'accessLevel', code: 'required' },
      { field: 'mediaRef', code: 'invalid_video_ref' },
    ]);
  });

  it('checks audio references against the audio format', () => {
    expect(errorsOf({ ...complete, mediaType: 'audio', mediaRef: VIDEO_ID })).toEqual([
      { field: 'mediaRef', code: 'invalid_audio_ref' },
    ]);
    expect(
      errorsOf({ ...complete, mediaType: 'audio', mediaRef: 'audio/fiqh/module-01.m4a' }),
    ).toEqual([]);
  });

  it('checks an optional thumbnail only when it is given', () => {
    expect(errorsOf({ ...complete, thumbnailRef: 'images/classes/fiqh-01.webp' })).toEqual([]);
    expect(errorsOf({ ...complete, thumbnailRef: 'https://example.com/a.png' })).toEqual([
      { field: 'thumbnailRef', code: 'invalid_image_ref' },
    ]);
  });
});

describe('reference formats', () => {
  it('accepts a Cloudflare Stream id in either case', () => {
    expect(isValidMediaRef('video', VIDEO_ID)).toBe(true);
    expect(isValidMediaRef('video', VIDEO_ID.toUpperCase())).toBe(true);
    expect(isValidMediaRef('video', VIDEO_ID.slice(1))).toBe(false);
  });

  it('rejects storage keys that try to leave their folder', () => {
    expect(isValidMediaRef('audio', 'audio/../secret.mp3')).toBe(false);
    expect(isValidMediaRef('audio', '/audio/a.mp3')).toBe(false);
    expect(isValidImageRef('images/a.gif')).toBe(false);
  });
});
