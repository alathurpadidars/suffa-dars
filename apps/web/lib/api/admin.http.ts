import { AdminOverview, StaffMe } from '@suffa/contracts/admin';
import { AdminDoubt, ListAdminDoubtsResponse } from '@suffa/contracts/doubts';
import { ListAdminPaymentsResponse } from '@suffa/contracts/payments';
import { AdminStudent, ListAdminStudentsResponse } from '@suffa/contracts/students';
import type { AdminApi } from './admin';
import { createHttpClient, segment } from './http';

/** The real adapter. Endpoints are listed in @suffa/contracts (admin, students, payments, doubts). */
export function createHttpAdminApi(baseUrl: string, fetchImpl?: typeof fetch): AdminApi {
  const http = createHttpClient(baseUrl, fetchImpl);
  return {
    me: () => http.get('/v1/admin/me', StaffMe),
    getOverview: () => http.get('/v1/admin/overview', AdminOverview),
    listStudents: async () =>
      (await http.get('/v1/admin/students', ListAdminStudentsResponse)).items,
    getStudent: (id) => http.get(`/v1/admin/students/${segment(id)}`, AdminStudent),
    createStudent: (request) => http.send('POST', '/v1/admin/students', request, AdminStudent),
    listPayments: async () =>
      (await http.get('/v1/admin/payments', ListAdminPaymentsResponse)).items,
    listDoubts: async () => (await http.get('/v1/admin/doubts', ListAdminDoubtsResponse)).items,
    getDoubt: (id) => http.get(`/v1/admin/doubts/${segment(id)}`, AdminDoubt),
    answerDoubt: (id, request) =>
      http.send('PUT', `/v1/admin/doubts/${segment(id)}/answer`, request, AdminDoubt),
  };
}
