import { Account } from '@suffa/contracts/account';
import { Enrolment } from '@suffa/contracts/admissions';
import {
  AuditPage,
  StaffEnrolmentPage,
  StaffPayment,
  StaffPaymentPage,
  UserDetail,
  UserPage,
} from '@suffa/contracts/staff';
import { createHttpClient, segment } from './http';
import { createCsrf, withQuery } from './session';
import type { StaffApi } from './staff';

/** The super admin calls over HTTP with the session cookie; enrol by hand sends the CSRF token. */
export function createHttpStaffApi(baseUrl: string, fetchImpl?: typeof fetch): StaffApi {
  const http = createHttpClient(baseUrl, fetchImpl);
  const csrf = createCsrf(http);

  return {
    account: () => http.get('/v1/me/account', Account),
    users: (query = {}) => http.get(withQuery('/v1/admin/users', query), UserPage),
    user: (userId) => http.get(`/v1/admin/users/${segment(userId)}`, UserDetail),
    enrolments: (query = {}) =>
      http.get(withQuery('/v1/admin/enrolments', query), StaffEnrolmentPage),
    enrolByHand: (request) => csrf.change('POST', '/v1/admin/enrolments', request, Enrolment),
    payments: (query = {}) => http.get(withQuery('/v1/admin/payments', query), StaffPaymentPage),
    payment: (paymentId) => http.get(`/v1/admin/payments/${segment(paymentId)}`, StaffPayment),
    audit: (query = {}) => http.get(withQuery('/v1/admin/audit', query), AuditPage),
  };
}
