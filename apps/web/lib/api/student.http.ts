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
import {
  AuthProblemCode,
  CSRF_HEADER,
  EmailCodeSent,
  EmailCodeSignIn,
  Session,
} from '@suffa/contracts/auth';
import { z } from 'zod';
import { ApiError } from './api-error';
import { createHttpClient, segment } from './http';
import type { StudentApi } from './student';

const NoContent = z.null();

/**
 * The student calls over HTTP with the session cookie. Changes also send the
 * CSRF token (docs: @suffa/contracts/auth). The token lives in memory only: after
 * a page reload it is fetched again from GET /v1/auth/session, and a change
 * refused with 403 CSRF_FAILED is tried once more with a fresh token.
 */
export function createHttpStudentApi(baseUrl: string, fetchImpl?: typeof fetch): StudentApi {
  const http = createHttpClient(baseUrl, fetchImpl);
  let csrfToken: string | null = null;

  async function freshToken(): Promise<string> {
    csrfToken = (await http.get('/v1/auth/session', Session)).csrfToken;
    return csrfToken;
  }

  async function change<T>(
    method: 'POST' | 'PUT',
    path: string,
    body: unknown,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const token = csrfToken ?? (await freshToken());
    try {
      return await http.send(method, path, body, schema, { [CSRF_HEADER]: token });
    } catch (err) {
      if (!(err instanceof ApiError && err.code === AuthProblemCode.csrfFailed)) throw err;
      return http.send(method, path, body, schema, { [CSRF_HEADER]: await freshToken() });
    }
  }

  return {
    async startSession(idToken) {
      const session = await http.send('POST', '/v1/auth/session', { idToken }, Session);
      csrfToken = session.csrfToken;
      return session;
    },
    async signOut() {
      await change('POST', '/v1/auth/sign-out', undefined, NoContent);
      csrfToken = null;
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
