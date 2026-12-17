import { beforeEach, describe, expect, it } from 'vitest';
import { createMockAdminClassesApi } from './admin-classes.mock';
import { createMockDb, type MockDb } from './db';
import { MemoryStorage } from './memory-storage';
import { SAMPLE_SUBJECTS } from './sample-data';
import { createMockSiteApi } from './site.mock';

describe('site mock', () => {
  let db: MockDb;
  const site = () => createMockSiteApi({ db });

  beforeEach(() => {
    db = createMockDb({ storage: new MemoryStorage() });
  });

  it('lists the courses and finds one by its code', async () => {
    const courses = await site().listCourses();
    const first = courses[0];
    if (!first) throw new Error('The sample data needs a course.');
    expect(await site().getCourse(first.code)).toEqual(first);
    await expect(site().getCourse('no-such-course')).rejects.toMatchObject({ status: 404 });
  });

  it('lists only published free classes, newest first', async () => {
    const free = await site().listFreeClasses();
    expect(free.length).toBeGreaterThan(0);
    expect(free.every((item) => item.accessLevel === 'free')).toBe(true);
    const times = free.map((item) => item.publishedAt);
    expect(times).toEqual([...times].sort().reverse());
  });

  it('shows a class on the website as soon as admin publishes it as free', async () => {
    const [subject] = SAMPLE_SUBJECTS;
    if (!subject) throw new Error('The sample data needs a subject.');
    const admin = createMockAdminClassesApi({ db });
    const draft = await admin.createClass({
      status: 'draft',
      title: 'Sample class from a test',
      subjectId: subject.id,
      mediaType: 'video',
      mediaRef: null,
      thumbnailRef: null,
      accessLevel: 'free',
    });
    await expect(site().getClass(draft.id)).rejects.toMatchObject({ status: 404 });

    await admin.updateClass(draft.id, {
      status: 'published',
      title: 'Sample class from a test',
      subjectId: subject.id,
      mediaType: 'video',
      mediaRef: '0123456789abcdef0123456789abcdef',
      thumbnailRef: null,
      accessLevel: 'free',
    });
    const [newest] = await site().listFreeClasses();
    expect(newest?.id).toBe(draft.id);
  });
});
