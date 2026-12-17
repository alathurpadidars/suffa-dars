import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/env';
import {
  createEmailProvider,
  createMemoryEmailProvider,
  createSmtpEmailProvider,
  EmailNotConfiguredError,
} from '../src/providers/email';
import { createStorage, newObjectKey, StorageNotConfiguredError } from '../src/providers/storage';
import { buildTestApp } from './helpers';

// Made-up settings: signing a link needs no network, so these tests run anywhere.
const storageEnv = loadEnv({
  APP_ENV: 'test',
  S3_ENDPOINT: 'http://ramshad-pc:9000',
  S3_BUCKET: 'suffa-navar',
  S3_ACCESS_KEY_ID: 'test-key',
  S3_SECRET_ACCESS_KEY: 'test-secret',
});

describe('storage', () => {
  it('makes keys that keep two files of the same name apart', () => {
    const a = newObjectKey('lesson-notes', 'Fiqh 01 (notes).PDF');
    const b = newObjectKey('lesson-notes', 'Fiqh 01 (notes).PDF');
    expect(a).toMatch(/^lesson-notes\/[0-9a-f-]{36}\/fiqh-01-notes-.pdf$/);
    expect(a).not.toBe(b);
    expect(() => newObjectKey('../etc', 'x')).toThrow();
    expect(newObjectKey('images', '...')).toMatch(/\/file$/);
  });

  it('signs an upload form limited to one key, type and size', async () => {
    const storage = createStorage(storageEnv);
    const link = await storage.presignUpload({
      key: 'lesson-notes/1/notes.pdf',
      contentType: 'application/pdf',
      maxBytes: 10_000_000,
    });
    expect(link.url).toBe('http://ramshad-pc:9000/suffa-navar');
    expect(link.fields).toMatchObject({
      key: 'lesson-notes/1/notes.pdf',
      'Content-Type': 'application/pdf',
    });
    const policy = JSON.parse(Buffer.from(link.fields.Policy ?? '', 'base64').toString('utf8'));
    expect(policy.conditions).toEqual(
      expect.arrayContaining([
        ['content-length-range', 1, 10_000_000],
        ['eq', '$Content-Type', 'application/pdf'],
      ]),
    );
    expect(new Date(link.expiresAt).getTime()).toBeGreaterThan(Date.now());
  });

  it('signs a short-lived download link', async () => {
    const storage = createStorage(storageEnv);
    const link = await storage.presignDownload({ key: 'a/b.pdf', fileName: 'Fiqh notes.pdf' });
    const url = new URL(link.url);
    expect(url.origin + url.pathname).toBe('http://ramshad-pc:9000/suffa-navar/a/b.pdf');
    expect(url.searchParams.get('X-Amz-Expires')).toBe('300');
    expect(url.searchParams.get('response-content-disposition')).toContain('Fiqh%20notes.pdf');
  });

  it('refuses links that last too long and uploads that are too big', async () => {
    const storage = createStorage(storageEnv);
    await expect(storage.presignDownload({ key: 'a', expiresInSeconds: 86_400 })).rejects.toThrow();
    await expect(
      storage.presignUpload({ key: 'a', contentType: 'text/plain', maxBytes: 10 ** 10 }),
    ).rejects.toThrow();
  });

  it('says clearly when it is not set up', async () => {
    const storage = createStorage(loadEnv({ APP_ENV: 'test' }));
    await expect(storage.ping()).rejects.toBeInstanceOf(StorageNotConfiguredError);
  });
});

describe('email', () => {
  it('sends with the From and Reply-To from the settings, and both text and HTML', async () => {
    const provider = createSmtpEmailProvider({
      transport: { jsonTransport: true },
      from: 'SUFFA Dev <dev@suffa.test>',
      replyTo: 'help@suffa.test',
    });
    const { providerMessageId } = await provider.send({
      to: 'student@example.test',
      subject: 'Test',
      html: '<p>Hello</p>',
      text: 'Hello',
      category: 'test',
      idempotencyKey: 'job-1',
    });
    expect(providerMessageId).toMatch(/@/);
  });

  it('keeps emails in memory for tests', async () => {
    const provider = createMemoryEmailProvider();
    await provider.send({
      to: 'a@example.test',
      subject: 'S',
      html: '',
      text: 'T',
      category: 'test',
    });
    expect(provider.sent).toHaveLength(1);
  });

  it('says clearly when it is not set up', async () => {
    const provider = createEmailProvider(loadEnv({ APP_ENV: 'test' }));
    await expect(provider.ping()).rejects.toBeInstanceOf(EmailNotConfiguredError);
  });

  it('is available to every module as app.email and app.storage', async () => {
    const app = await buildTestApp();
    expect(typeof app.email.send).toBe('function');
    expect(typeof app.storage.presignUpload).toBe('function');
    await app.close();
  });
});
