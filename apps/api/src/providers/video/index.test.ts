import { describe, expect, it } from 'vitest';
import type { Storage } from '../storage';
import { createLaptopVideo } from '.';

/** Storage that remembers what was asked and which keys hold a file. */
function fakeStorage() {
  const files = new Set<string>();
  const asked: unknown[] = [];
  const storage: Storage = {
    ping: async () => undefined,
    presignUpload: async (input) => {
      asked.push(input);
      return {
        key: input.key,
        url: 'http://minio.test/bucket',
        fields: { key: input.key },
        expiresAt: '2027-01-01T00:00:00.000Z',
      };
    },
    presignDownload: async ({ key }) => ({
      url: `http://minio.test/bucket/${key}`,
      expiresAt: '2027-01-01T00:00:00.000Z',
    }),
    delete: async () => undefined,
    sizeOf: async (key) => (files.has(key) ? 1024 : null),
  };
  return { storage, files, asked };
}

describe('the laptop video provider', () => {
  it('uploads with a signed form of the exact size, and is ready only when storage has the file', async () => {
    const { storage, files, asked } = fakeStorage();
    const video = createLaptopVideo(storage);
    const { ref, upload } = await video.createUpload({
      recordingId: '0190f3c2-7a1b-7c3d-8e4f-000000000001',
      format: 'audio',
      sizeBytes: 2048,
    });
    expect(ref).toMatch(/^recordings\/.*\.m4a$/);
    expect(upload.protocol).toBe('post');
    expect(asked[0]).toMatchObject({ contentType: 'audio/mp4', maxBytes: 2048 });

    expect(await video.checkState(ref, 'audio')).toEqual({ state: 'waiting' });
    files.add(ref);
    expect(await video.checkState(ref, 'audio')).toEqual({ state: 'ready' });
    expect((await video.playback(ref, 'audio')).url).toContain(ref);
  });
});
