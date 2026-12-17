import { ListSubjectOptionsResponse } from '@suffa/contracts/curriculum';
import { AdminClass, ListAdminClassesResponse } from '@suffa/contracts/media';
import type { AdminClassesApi } from './admin-classes';
import { createHttpClient, segment } from './http';

/** The real adapter. Endpoints are listed in @suffa/contracts/media. */
export function createHttpAdminClassesApi(
  baseUrl: string,
  fetchImpl?: typeof fetch,
): AdminClassesApi {
  const http = createHttpClient(baseUrl, fetchImpl);
  const classPath = (classId: string) => `/v1/admin/classes/${segment(classId)}`;

  return {
    listClasses: async () => (await http.get('/v1/admin/classes', ListAdminClassesResponse)).items,
    getClass: (classId) => http.get(classPath(classId), AdminClass),
    createClass: (request) => http.send('POST', '/v1/admin/classes', request, AdminClass),
    updateClass: (classId, request) => http.send('PUT', classPath(classId), request, AdminClass),
    listSubjects: async () =>
      (await http.get('/v1/admin/subjects', ListSubjectOptionsResponse)).items,
  };
}
