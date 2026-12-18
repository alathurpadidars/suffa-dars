import { Account } from '@suffa/contracts/account';
import {
  AdmissionsProblemCode,
  Consent,
  Enrolment,
  ListEnrolmentsResponse,
  ListPaymentsResponse,
  Payment,
  Profile,
  StartPaymentResponse,
} from '@suffa/contracts/admissions';
import { EmailCodeSent, EmailCodeSignIn, Session } from '@suffa/contracts/auth';
import { z } from 'zod';
import { ApiError } from './api-error';
import { createHttpClient, segment } from './http';
import { createCsrf } from './session';
import type { StudentApi } from './student';

const NoContent = z.null();

/**
 * The student calls over HTTP with the session cookie. Changes also send the
 * CSRF token (./session.ts).
 */
export function createHttpStudentApi(baseUrl: string, fetchImpl?: typeof fetch): StudentApi {
  const http = createHttpClient(baseUrl, fetchImpl);
  const csrf = createCsrf(http);
  const change = csrf.change;

  return {
    async startSession(idToken) {
      const session = await http.send('POST', '/v1/auth/session', { idToken }, Session);
      csrf.remember(session.csrfToken);
      return session;
    },
    async signOut() {
      await change('POST', '/v1/auth/sign-out', undefined, NoContent);
      csrf.remember(null);
    },
    sendEmailCode: (request) => http.send('POST', '/v1/auth/email-codes', request, EmailCodeSent),
    checkEmailCode: (request) =>
      http.send('POST', '/v1/auth/email-codes/check', request, EmailCodeSignIn),
    account: () => http.get('/v1/me/account', Account),
    async profile() {
      try {
        return await http.get('/v1/me/profile', Profile);
      } catch (err) {
        if (err instanceof ApiError && err.code === AdmissionsProblemCode.profileNotFound) {
          return null;
        }
        throw err;
      }
    },
    saveProfile: (request) => change('PUT', '/v1/me/profile', request, Profile),
    acceptPolicy: (request) => change('POST', '/v1/me/consents', request, Consent),
    enrolments: async () => (await http.get('/v1/me/enrolments', ListEnrolmentsResponse)).items,
    enrol: (request) => change('POST', '/v1/me/enrolments', request, Enrolment),
    startPayment: (enrolmentId) =>
      change(
        'POST',
        `/v1/me/enrolments/${segment(enrolmentId)}/payments`,
        undefined,
        StartPaymentResponse,
      ),
    payments: async () => (await http.get('/v1/me/payments', ListPaymentsResponse)).items,
    payment: (paymentId) => http.get(`/v1/me/payments/${segment(paymentId)}`, Payment),
    checkoutResult: (paymentId, request) =>
      change('POST', `/v1/me/payments/${segment(paymentId)}/checkout`, request, Payment),
  };
}
