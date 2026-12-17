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

let instance: SiteApi | undefined;

export function siteApi(): SiteApi {
  instance ??=
    apiMode() === 'http'
      ? createHttpSiteApi(apiBaseUrl())
      : createMockSiteApi({ db: browserMockDb() });
  return instance;
}
