'use client';

import { AdmissionsProblemCode } from '@suffa/contracts/admissions';
import type { AskDoubtRequest, StudentDoubt } from '@suffa/contracts/doubts';
import type {
  CompleteProfileRequest,
  SendCodeRequest,
  VerifyCodeRequest,
} from '@suffa/contracts/learner';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/api-error';
import { learnerApi } from '../api/learner';
import { studentApi } from '../api/student';
import { PAYMENT_POLL_MS } from '../payments/apply';
import { isPreviewAvailable } from '../preview-access';

export const learnKeys = {
  all: ['learn'] as const,
  me: ['learn', 'me'] as const,
  learning: ['learn', 'learning'] as const,
  lesson: (classId: string) => ['learn', 'lesson', classId] as const,
  doubts: ['learn', 'doubts'] as const,
  receipts: ['learn', 'receipts'] as const,
  enrolments: ['learn', 'enrolments'] as const,
  payments: ['learn', 'payments'] as const,
  profile: ['learn', 'profile'] as const,
};

export function isSignedOut(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

/** Signed in on the real API, but the sign-up form is not saved yet (#36 shows it). */
export function needsProfile(error: unknown): boolean {
  return error instanceof ApiError && error.code === AdmissionsProblemCode.profileNotFound;
}

/**
 * The signed-in student. Errors with 401 when signed out; that is not retried.
 * TODO(auth): sign-in exists only in the development preview (lib/preview-access.ts),
 * so elsewhere this never asks; remove `enabled` when the auth module ships.
 */
export function useMe() {
  return useQuery({
    queryKey: learnKeys.me,
    queryFn: () => learnerApi().me(),
    retry: (failures, error) => !isSignedOut(error) && !needsProfile(error) && failures < 1,
    enabled: isPreviewAvailable(),
  });
}

/** Courses and free classes of the signed-in student. Pass false while signed out. */
export function useLearning(enabled = true) {
  return useQuery({
    queryKey: learnKeys.learning,
    queryFn: () => learnerApi().learning(),
    enabled,
  });
}

export function useLesson(classId: string) {
  return useQuery({
    queryKey: learnKeys.lesson(classId),
    queryFn: () => learnerApi().lesson(classId),
    retry: (failures, error) =>
      !(error instanceof ApiError && [401, 403, 404].includes(error.status)) && failures < 1,
  });
}

export function useMyDoubts() {
  return useQuery({ queryKey: learnKeys.doubts, queryFn: () => learnerApi().myDoubts() });
}

export function useReceipts() {
  return useQuery({ queryKey: learnKeys.receipts, queryFn: () => learnerApi().receipts() });
}

/**
 * The signed-in student's enrolments and payments from the SUFFA API, for "My course"
 * (#38). Always the real API (lib/api/student.ts). Errors with 401 when signed out.
 */
export function useMyEnrolments() {
  return useQuery({
    queryKey: learnKeys.enrolments,
    queryFn: () => studentApi().enrolments(),
    retry: (failures, error) => !isSignedOut(error) && failures < 1,
  });
}

export function useMyPayments() {
  return useQuery({
    queryKey: learnKeys.payments,
    queryFn: () => studentApi().payments(),
    retry: (failures, error) => !isSignedOut(error) && failures < 1,
  });
}

/**
 * One payment, for the result page (#37). While it is "pending" it asks again every
 * few seconds, until `poll` is false: the status changes only after Razorpay's webhook.
 */
export function useMyPayment(paymentId: string, poll: boolean) {
  return useQuery({
    queryKey: [...learnKeys.payments, paymentId] as const,
    queryFn: () => studentApi().payment(paymentId),
    retry: (failures, error) => !isSignedOut(error) && failures < 1,
    refetchInterval: (query) =>
      poll && query.state.data?.status === 'pending' ? PAYMENT_POLL_MS : false,
  });
}

/** The sign-up form as saved on the API, or null before it is saved (#36). */
export function useMyProfile() {
  return useQuery({
    queryKey: learnKeys.profile,
    queryFn: () => studentApi().profile(),
    retry: (failures, error) => !isSignedOut(error) && failures < 1,
  });
}

export function useSendCode() {
  return useMutation({ mutationFn: (request: SendCodeRequest) => learnerApi().sendCode(request) });
}

/**
 * After sign-in or sign-out every cached answer may belong to someone else. The
 * Firebase sign-in (#36) calls this once our session has started.
 */
export function useResetAfterAccountChange() {
  const queryClient = useQueryClient();
  return () => queryClient.resetQueries({ queryKey: learnKeys.all });
}

export function useVerifyCode() {
  const reset = useResetAfterAccountChange();
  return useMutation({
    mutationFn: (request: VerifyCodeRequest) => learnerApi().verifyCode(request),
    onSuccess: (result) => (result.result === 'signed_in' ? reset() : undefined),
  });
}

export function useCompleteProfile() {
  const reset = useResetAfterAccountChange();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CompleteProfileRequest) => learnerApi().completeProfile(request),
    onSuccess: async () => {
      await reset();
      // A new student changes the admin counts.
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useSignOut() {
  const reset = useResetAfterAccountChange();
  return useMutation({ mutationFn: () => learnerApi().signOut(), onSuccess: () => reset() });
}

export function useApply() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (courseId: string) => learnerApi().apply(courseId),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export function useAskDoubt(classId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: AskDoubtRequest) => learnerApi().askDoubt(classId, request),
    onSuccess: (doubt) => {
      // Show it at once under the class, then confirm with the API.
      queryClient.setQueryData<StudentDoubt[]>(learnKeys.doubts, (old) =>
        old ? [doubt, ...old] : old,
      );
      void queryClient.invalidateQueries({ queryKey: learnKeys.doubts });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}
