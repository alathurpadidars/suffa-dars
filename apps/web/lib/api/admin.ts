import type { AdminOverview, StaffMe } from '@suffa/contracts/admin';
import type { AdminDoubt, AnswerDoubtRequest } from '@suffa/contracts/doubts';
import type { AdminPayment } from '@suffa/contracts/payments';
import type { AdminStudent, CreateStudentRequest } from '@suffa/contracts/students';
import { createHttpAdminApi } from './admin.http';
import { createMockAdminApi } from './mock/admin.mock';
import { browserMockDb } from './mock/browser';
import { apiBaseUrl, apiMode } from './mode';

/**
 * Students, payments, doubts and the overview counts, for staff. The API filters
 * everything by the staff member's permissions (women's-track rule: ./contracts students).
 */
export interface AdminApi {
  me(): Promise<StaffMe>;
  getOverview(): Promise<AdminOverview>;
  listStudents(): Promise<AdminStudent[]>;
  getStudent(studentId: string): Promise<AdminStudent>;
  createStudent(request: CreateStudentRequest): Promise<AdminStudent>;
  /** Newest first. */
  listPayments(): Promise<AdminPayment[]>;
  /** Newest first. */
  listDoubts(): Promise<AdminDoubt[]>;
  getDoubt(doubtId: string): Promise<AdminDoubt>;
  answerDoubt(doubtId: string, request: AnswerDoubtRequest): Promise<AdminDoubt>;
}

let instance: AdminApi | undefined;

export function adminApi(): AdminApi {
  instance ??=
    apiMode() === 'http'
      ? createHttpAdminApi(apiBaseUrl())
      : createMockAdminApi({ db: browserMockDb() });
  return instance;
}
