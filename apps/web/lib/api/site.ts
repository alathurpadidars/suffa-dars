import type { Course, PublicClass } from '@suffa/contracts/catalogue';
import { browserMockDb } from './mock/browser';
import { createMockSiteApi } from './mock/site.mock';
import { apiBaseUrl, apiMode } from './mode';
import { createHttpSiteApi } from './site.http';

/** The public catalogue: courses and free classes, for visitors and students. */
export interface SiteApi {
  listCourses(): Promise<Course[]>;
  getCourse(code: string): Promise<Course>;
  /** Published free classes, newest first. */
  listFreeClasses(): Promise<PublicClass[]>;
  getClass(classId: string): Promise<PublicClass>;
}

/**
 * Courses and their plans come from the API (courses module). The API has no
 * classes yet (lessons come after admissions), so in `next dev` the classes stay
 * on the sample data even in http mode; a production build always calls the API.
 */
export function createSiteApi(
  mode = apiMode(),
  production = process.env.NODE_ENV === 'production',
): SiteApi {
  if (mode === 'mock') return createMockSiteApi({ db: browserMockDb() });
  const http = createHttpSiteApi(apiBaseUrl());
  if (production) return http;
  const sample = createMockSiteApi({ db: browserMockDb() });
  return { ...http, listFreeClasses: sample.listFreeClasses, getClass: sample.getClass };
}

let instance: SiteApi | undefined;

export function siteApi(): SiteApi {
  instance ??= createSiteApi();
  return instance;
}
