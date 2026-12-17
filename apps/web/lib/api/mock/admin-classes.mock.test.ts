import type { SaveAdminClassRequest } from '@suffa/contracts/media';
import { beforeEach, describe, expect, it } from 'vitest';
import { ApiError } from '../api-error';
import { createMockAdminClassesApi } from './admin-classes.mock';
import { createMockDb, MOCK_SAVE_FAILED, MOCK_STORAGE_KEY, mockControls } from './db';
import { MemoryStorage } from './memory-storage';
import { SAMPLE_SUBJECTS } from './sample-data';

const VIDEO_ID = '0123456789abcdef0123456789abcdef';
const [SUBJECT] = SAMPLE_SUBJECTS;
if (!SUBJECT) throw new Error('The sample data needs at least one subject.');

const draft: SaveAdminClassRequest = {
  status: 'draft',
  title: 'Journey test class',
  subjectId: null,
  mediaType: 'video',
  mediaRef: null,
  thumbnailRef: null,
  accessLevel: null,
};

describe('admin classes mock', () => {
  let storage: MemoryStorage;
  let clock: number;
  /** Every call to now() is one minute later, so edit times are distinct. */
  const tick = () => {
    clock += 60_000;
    return new Date(clock);
  };
  const api = () => createMockAdminClassesApi({ storage, now: tick });
  const controls = () => mockControls(createMockDb({ storage, now: tick }));

  beforeEach(() => {
    storage = new MemoryStorage();
    clock = Date.UTC(2026, 11, 17, 9, 0, 0);
  });

  it('starts with clearly labelled sample data', async () => {
    const items = await api().listClasses();
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) expect(item.title.startsWith('Sample')).toBe(true);
  });

  it('keeps a saved draft after a "refresh" (a new adapter on the same storage)', async () => {
    const created = await api().createClass(draft);
    expect(created.status).toBe('draft');
    expect(created.publishedAt).toBeNull();

    const afterRefresh = api();
    expect(await afterRefresh.getClass(created.id)).toEqual(created);
    expect((await afterRefresh.listClasses())[0]?.id).toBe(created.id);
  });

  it('publishes an edited draft and lists it as published and restricted', async () => {
    const created = await api().createClass(draft);
    const published = await api().updateClass(created.id, {
      ...draft,
      status: 'published',
      subjectId: SUBJECT.id,
      mediaRef: VIDEO_ID.toUpperCase(),
      accessLevel: 'enrolled',
    });

    expect(published).toMatchObject({
      status: 'published',
      accessLevel: 'enrolled',
      subject: SUBJECT,
      mediaRef: VIDEO_ID,
    });
    expect(published.publishedAt).toBe(published.updatedAt);
    const listed = (await api().listClasses()).find((item) => item.id === created.id);
    expect(listed?.status).toBe('published');
  });

  it('refuses to publish a class without media, and changes nothing', async () => {
    const created = await api().createClass(draft);
    const attempt = api().updateClass(created.id, {
      ...draft,
      subjectId: SUBJECT.id,
      accessLevel: 'free',
      // Sent on purpose without media, as a client that skips its own checks would.
      status: 'published',
    } as unknown as SaveAdminClassRequest);

    await expect(attempt).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      fieldErrors: [{ field: 'mediaRef', code: 'required' }],
    });
    expect((await api().getClass(created.id)).status).toBe('draft');
  });

  it('keeps the first publish time when a published class is edited again', async () => {
    const published = await api().createClass({
      ...draft,
      status: 'published',
      subjectId: SUBJECT.id,
      mediaRef: VIDEO_ID,
      accessLevel: 'free',
    });
    const edited = await api().updateClass(published.id, {
      ...draft,
      status: 'published',
      title: 'Renamed',
      subjectId: SUBJECT.id,
      mediaRef: VIDEO_ID,
      accessLevel: 'free',
    });
    expect(edited.publishedAt).toBe(published.publishedAt);
    expect(edited.updatedAt).not.toBe(published.updatedAt);

    const movedBack = await api().updateClass(published.id, { ...draft, title: 'Renamed' });
    expect(movedBack.status).toBe('draft');
    expect(movedBack.publishedAt).toBeNull();
  });

  it('fails saves on request without touching stored data', async () => {
    const mock = api();
    controls().setFailSaves(true);
    const before = storage.getItem(MOCK_STORAGE_KEY);
    await expect(mock.createClass(draft)).rejects.toBeInstanceOf(ApiError);
    await expect(mock.createClass(draft)).rejects.toMatchObject({ code: MOCK_SAVE_FAILED });
    expect(storage.getItem(MOCK_STORAGE_KEY)).toBe(before);
  });

  it('answers 404 for an unknown class', async () => {
    await expect(api().getClass('019b2c4e-0000-7000-8000-ffffffffffff')).rejects.toMatchObject({
      status: 404,
      code: 'CLASS_NOT_FOUND',
    });
  });

  it('can start empty, for the first-run screens', async () => {
    controls().removeAllClasses();
    expect(await api().listClasses()).toEqual([]);
    controls().resetToSampleData();
    expect((await api().listClasses()).length).toBeGreaterThan(0);
  });
});
