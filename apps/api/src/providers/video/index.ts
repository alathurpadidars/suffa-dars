import type { Storage } from '../storage';
import { newObjectKey } from '../storage';

// Lesson recordings (ADR 0011, docs/05-video-platform.md). Every module uses
// this interface, never a video service's own API.
//
// - "laptop" (now): the file goes to MinIO on the dev server with a signed form
//   and plays from there. No Cloudflare account is needed, so every laptop works.
//   Nobody tells the API that an upload finished, so it asks storage itself
//   (docs/05 §5, "poll" in development). The browser's word is never enough
//   (hard rule 5).
// - "cloudflare" (next, once the development Stream account exists, TODO(lead)):
//   resumable uploads to Cloudflare Stream, "ready" from its signed webhook,
//   signed 6-hour playback tokens.

export type VideoFormat = 'video' | 'audio';

export type VideoUpload = {
  url: string;
  protocol: 'tus' | 'post';
  fields: Record<string, string>;
  expiresAt: string;
};

export type VideoState = { state: 'waiting' } | { state: 'ready' } | { state: 'failed' };

export interface VideoProvider {
  readonly name: 'laptop' | 'cloudflare';
  /** The largest file this provider takes, in bytes. */
  readonly maxBytes: number;
  /** A one-time upload for a new recording; `ref` is the provider's name for it. */
  createUpload(input: {
    recordingId: string;
    format: VideoFormat;
    sizeBytes: number;
  }): Promise<{ ref: string; upload: VideoUpload }>;
  /** Asks the provider whether a recording is ready. Used where no webhook can arrive. */
  checkState(ref: string, format: VideoFormat): Promise<VideoState>;
  /** A signed address to play the whole recording, for a short time. */
  playback(ref: string, format: VideoFormat): Promise<{ url: string; expiresAt: string }>;
}

const CONTENT_TYPE: Record<VideoFormat, string> = { video: 'video/mp4', audio: 'audio/mp4' };
const EXTENSION: Record<VideoFormat, string> = { video: 'mp4', audio: 'm4a' };

/** Laptops: recordings in MinIO, as MP4 (video) or M4A (audio). */
export function createLaptopVideo(storage: Storage): VideoProvider {
  return {
    name: 'laptop',
    // The storage form upload's own limit: enough for test recordings.
    maxBytes: 500 * 1024 * 1024,
    async createUpload({ recordingId, format, sizeBytes }) {
      const link = await storage.presignUpload({
        key: newObjectKey('recordings', `${recordingId}.${EXTENSION[format]}`),
        contentType: CONTENT_TYPE[format],
        maxBytes: sizeBytes,
        expiresInSeconds: 60 * 60,
      });
      return {
        ref: link.key,
        upload: { url: link.url, protocol: 'post', fields: link.fields, expiresAt: link.expiresAt },
      };
    },
    async checkState(ref) {
      return (await storage.sizeOf(ref)) === null ? { state: 'waiting' } : { state: 'ready' };
    },
    playback: (ref) => storage.presignDownload({ key: ref, expiresInSeconds: 60 * 60 }),
  };
}

/**
 * For tests: keeps recordings in memory. `finish(ref)` plays the part of the
 * finished upload, `fail(ref)` of a broken one.
 */
export function createMemoryVideo(maxBytes = 500 * 1024 * 1024) {
  const states = new Map<string, VideoState['state']>();
  let next = 0;
  const provider: VideoProvider & {
    finish(ref: string): void;
    fail(ref: string): void;
    refs(): string[];
  } = {
    name: 'laptop',
    maxBytes,
    async createUpload({ recordingId, format }) {
      next += 1;
      const ref = `memory/${format}/${recordingId}/${next}`;
      states.set(ref, 'waiting');
      return {
        ref,
        upload: {
          url: 'http://storage.test/upload',
          protocol: 'post',
          fields: { key: ref },
          expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        },
      };
    },
    async checkState(ref) {
      return { state: states.get(ref) ?? 'failed' };
    },
    async playback(ref) {
      return {
        url: `http://storage.test/play/${encodeURIComponent(ref)}`,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      };
    },
    finish: (ref) => states.set(ref, 'ready'),
    fail: (ref) => states.set(ref, 'failed'),
    refs: () => [...states.keys()],
  };
  return provider;
}
