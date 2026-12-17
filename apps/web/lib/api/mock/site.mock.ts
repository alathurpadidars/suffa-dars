import { CatalogueProblemCode, type PublicClass } from '@suffa/contracts/catalogue';
import type { SiteApi } from '../site';
import { createMockDb, type MockDb, type MockOptions } from './db';
import { problem } from './errors';
import { toPublicClass } from './joins';
import { SAMPLE_COURSES } from './sample-data';

// DEVELOPMENT-ONLY stand-in for the public catalogue endpoints.

export function createMockSiteApi(options: MockOptions | { db: MockDb }): SiteApi {
  const db = 'db' in options ? options.db : createMockDb(options);

  const published = (): PublicClass[] =>
    db
      .read()
      .classes.map(toPublicClass)
      .filter((item): item is PublicClass => item !== null)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return {
    async listCourses() {
      await db.settle();
      return structuredClone([...SAMPLE_COURSES]);
    },
    async getCourse(code) {
      await db.settle();
      const found = SAMPLE_COURSES.find((course) => course.code === code);
      if (!found) throw problem(404, CatalogueProblemCode.courseNotFound);
      return structuredClone(found);
    },
    async listFreeClasses() {
      await db.settle();
      return published().filter((item) => item.accessLevel === 'free');
    },
    async getClass(classId) {
      await db.settle();
      const found = published().find((item) => item.id === classId);
      if (!found) throw problem(404, CatalogueProblemCode.classNotFound);
      return found;
    },
  };
}
