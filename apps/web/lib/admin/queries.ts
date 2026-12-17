'use client';

import { AdminPermission } from '@suffa/contracts/admin';
import type { AnswerDoubtRequest } from '@suffa/contracts/doubts';
import type { CreateStudentRequest } from '@suffa/contracts/students';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/admin';
import { ApiError } from '../api/api-error';

export const adminKeys = {
  all: ['admin'] as const,
  staff: ['admin', 'me'] as const,
  overview: ['admin', 'overview'] as const,
  students: ['admin', 'students'] as const,
  student: (studentId: string) => ['admin', 'students', studentId] as const,
  payments: ['admin', 'payments'] as const,
  doubts: ['admin', 'doubts'] as const,
  doubt: (doubtId: string) => ['admin', 'doubts', doubtId] as const,
};

const noRetryOn404 = (failures: number, error: Error) =>
  !(error instanceof ApiError && error.status === 404) && failures < 1;

export function useStaff() {
  return useQuery({ queryKey: adminKeys.staff, queryFn: () => adminApi().me() });
}

/**
 * Whether the signed-in staff member has a permission. Hiding a button is only a
 * courtesy; the API decides (docs/12 section 4).
 */
export function useCan(permission: AdminPermission): boolean {
  return useStaff().data?.permissions.includes(permission) ?? false;
}

export const useCanSeeWomenTrack = () => useCan(AdminPermission.womenTrackView);

export function useOverview() {
  return useQuery({ queryKey: adminKeys.overview, queryFn: () => adminApi().getOverview() });
}

export function useStudents() {
  return useQuery({ queryKey: adminKeys.students, queryFn: () => adminApi().listStudents() });
}

export function useStudent(studentId: string) {
  return useQuery({
    queryKey: adminKeys.student(studentId),
    queryFn: () => adminApi().getStudent(studentId),
    retry: noRetryOn404,
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateStudentRequest) => adminApi().createStudent(request),
    onSuccess: (student) => {
      queryClient.setQueryData(adminKeys.student(student.id), student);
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

export function usePayments() {
  return useQuery({ queryKey: adminKeys.payments, queryFn: () => adminApi().listPayments() });
}

export function useDoubts() {
  return useQuery({ queryKey: adminKeys.doubts, queryFn: () => adminApi().listDoubts() });
}

export function useDoubt(doubtId: string) {
  return useQuery({
    queryKey: adminKeys.doubt(doubtId),
    queryFn: () => adminApi().getDoubt(doubtId),
    retry: noRetryOn404,
  });
}

export function useAnswerDoubt(doubtId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: AnswerDoubtRequest) => adminApi().answerDoubt(doubtId, request),
    onSuccess: (doubt) => {
      queryClient.setQueryData(adminKeys.doubt(doubt.id), doubt);
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
      // The student sees the answer in My doubts.
      void queryClient.invalidateQueries({ queryKey: ['learn'] });
    },
  });
}
