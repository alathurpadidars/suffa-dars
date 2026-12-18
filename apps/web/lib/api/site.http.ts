import {
  Course,
  ListCoursesResponse,
  ListPublicClassesResponse,
  PublicClass,
} from '@suffa/contracts/catalogue';
import { createHttpClient, type HttpClientOptions, segment } from './http';
import type { SiteApi } from './site';

export function createHttpSiteApi(
  baseUrl: string,
  fetchImpl?: typeof fetch,
  options?: HttpClientOptions,
): SiteApi {
  const http = createHttpClient(baseUrl, fetchImpl, options);
  return {
    listCourses: async () => (await http.get('/v1/courses', ListCoursesResponse)).items,
    getCourse: (code) => http.get(`/v1/courses/${segment(code)}`, Course),
    listFreeClasses: async () =>
      (await http.get('/v1/classes?access=free', ListPublicClassesResponse)).items,
    getClass: (classId) => http.get(`/v1/classes/${segment(classId)}`, PublicClass),
  };
}
