import { AdmissionsProblemCode, type Payment } from '@suffa/contracts/admissions';
import { ListStudentDoubtsResponse, StudentDoubt } from '@suffa/contracts/doubts';
import { LearningResponse, Lesson, type Me } from '@suffa/contracts/learner';
import type { Receipt } from '@suffa/contracts/payments';
import { ApiError } from './api-error';
import { createHttpClient, segment } from './http';
import type { LearnerApi } from './learner';
import { createHttpStudentApi } from './student.http';

/**
 * The student area on the real API (#97). Who is signed in, sign-out and receipts
 * come from the admissions endpoints (GET /v1/me/account, /v1/me/profile,
 * /v1/me/payments, POST /v1/auth/sign-out) through the student adapter, and are
 * turned into the shapes the screens already use (`Me`, `Receipt`), so no screen
 * changes. Lessons and doubts still call the routes #92 and #94 will add.
 */
export function createHttpLearnerApi(baseUrl: string, fetchImpl?: typeof fetch): LearnerApi {
  const http = createHttpClient(baseUrl, fetchImpl);
  const student = createHttpStudentApi(baseUrl, fetchImpl);

  return {
    // On the real API students sign in with Firebase (lib/auth/sign-in.ts, #36) and
    // fill in the sign-up form through StudentApi; these steps are the sample's only.
    sendCode: async () => notOnTheRealApi('The SMS and WhatsApp codes come from Firebase (#36).'),
    verifyCode: async () => notOnTheRealApi('The SMS and WhatsApp codes come from Firebase (#36).'),
    completeProfile: async () =>
      notOnTheRealApi('The sign-up form uses StudentApi.saveProfile (#36).'),

    /** 401 when signed out; 404 PROFILE_NOT_FOUND until the sign-up form is saved. */
    async me() {
      const [account, profile] = await Promise.all([student.account(), student.profile()]);
      if (!profile) {
        throw new ApiError({
          status: 404,
          code: AdmissionsProblemCode.profileNotFound,
          title: 'The sign-up form is not filled in yet',
        });
      }
      return {
        id: account.id,
        fullName: profile.fullName,
        gender: profile.gender,
        track: profile.track,
        phone: account.phone,
        email: account.email,
        whatsapp: profile.whatsapp,
        country: profile.country,
      } satisfies Me;
    },
    signOut: () => student.signOut(),
    receipts: async () => (await student.payments()).flatMap(toReceipt),

    // Joining a course needs a fee plan and a package, chosen on the Apply screen
    // (#37, POST /v1/me/enrolments through StudentApi.enrol).
    apply: async () => notOnTheRealApi('Applying is done on the Apply screen (#37).'),

    learning: () => http.get('/v1/me/learning', LearningResponse),
    lesson: (classId) => http.get(`/v1/me/classes/${segment(classId)}`, Lesson),
    askDoubt: (classId, request) =>
      http.send('POST', `/v1/classes/${segment(classId)}/doubts`, request, StudentDoubt),
    myDoubts: async () => (await http.get('/v1/me/doubts', ListStudentDoubtsResponse)).items,
  };
}

/** A receipt exists only for a paid (or later refunded) payment. */
function toReceipt(payment: Payment): Receipt[] {
  if (payment.paidAt === null || payment.receiptNo === null) return [];
  if (payment.status !== 'paid' && payment.status !== 'refunded') return [];
  return [
    {
      id: payment.id,
      course: payment.course,
      amountMinor: payment.amountMinor,
      currency: payment.currency,
      method: payment.method ?? 'other',
      status: payment.status === 'paid' ? 'captured' : 'refunded',
      capturedAt: payment.paidAt,
      receiptNo: payment.receiptNo,
    },
  ];
}

function notOnTheRealApi(detail: string): never {
  throw new ApiError({ status: 501, code: 'NOT_ON_THE_REAL_API', title: 'Not available', detail });
}
