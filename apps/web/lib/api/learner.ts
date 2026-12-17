import type { AskDoubtRequest, StudentDoubt } from '@suffa/contracts/doubts';
import type {
  CompleteProfileRequest,
  LearningResponse,
  Lesson,
  Me,
  SendCodeRequest,
  SendCodeResponse,
  VerifyCodeRequest,
  VerifyCodeResponse,
} from '@suffa/contracts/learner';
import type { Receipt } from '@suffa/contracts/payments';
import type { Enrolment } from '@suffa/contracts/students';
import { createHttpLearnerApi } from './learner.http';
import { browserMockDb } from './mock/browser';
import { createMockLearnerApi } from './mock/learner.mock';
import { apiBaseUrl, apiMode } from './mode';

/** The student side, the same endpoints the Android app uses (docs/14). */
export interface LearnerApi {
  sendCode(request: SendCodeRequest): Promise<SendCodeResponse>;
  verifyCode(request: VerifyCodeRequest): Promise<VerifyCodeResponse>;
  completeProfile(request: CompleteProfileRequest): Promise<Me>;
  /** Throws ApiError 401 when signed out. */
  me(): Promise<Me>;
  signOut(): Promise<void>;
  learning(): Promise<LearningResponse>;
  lesson(classId: string): Promise<Lesson>;
  apply(courseId: string): Promise<Enrolment>;
  askDoubt(classId: string, request: AskDoubtRequest): Promise<StudentDoubt>;
  /** Newest first. */
  myDoubts(): Promise<StudentDoubt[]>;
  receipts(): Promise<Receipt[]>;
}

let instance: LearnerApi | undefined;

export function learnerApi(): LearnerApi {
  instance ??=
    apiMode() === 'http'
      ? createHttpLearnerApi(apiBaseUrl())
      : createMockLearnerApi({ db: browserMockDb() });
  return instance;
}
