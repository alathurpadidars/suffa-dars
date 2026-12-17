import { ListStudentDoubtsResponse, StudentDoubt } from '@suffa/contracts/doubts';
import {
  LearningResponse,
  Lesson,
  Me,
  SendCodeResponse,
  VerifyCodeResponse,
} from '@suffa/contracts/learner';
import { ListReceiptsResponse } from '@suffa/contracts/payments';
import { Enrolment } from '@suffa/contracts/students';
import { z } from 'zod';
import { createHttpClient, segment } from './http';
import type { LearnerApi } from './learner';

export function createHttpLearnerApi(baseUrl: string, fetchImpl?: typeof fetch): LearnerApi {
  const http = createHttpClient(baseUrl, fetchImpl);
  return {
    sendCode: (request) => http.send('POST', '/v1/auth/code', request, SendCodeResponse),
    verifyCode: (request) => http.send('POST', '/v1/auth/code/verify', request, VerifyCodeResponse),
    completeProfile: (request) => http.send('PUT', '/v1/me/profile', request, Me),
    me: () => http.get('/v1/me', Me),
    signOut: async () => {
      await http.send('POST', '/v1/auth/sign-out', {}, z.unknown());
    },
    learning: () => http.get('/v1/me/learning', LearningResponse),
    lesson: (classId) => http.get(`/v1/me/classes/${segment(classId)}`, Lesson),
    apply: (courseId) =>
      http.send('POST', `/v1/courses/${segment(courseId)}/applications`, {}, Enrolment),
    askDoubt: (classId, request) =>
      http.send('POST', `/v1/classes/${segment(classId)}/doubts`, request, StudentDoubt),
    myDoubts: async () => (await http.get('/v1/me/doubts', ListStudentDoubtsResponse)).items,
    receipts: async () => (await http.get('/v1/me/receipts', ListReceiptsResponse)).items,
  };
}
