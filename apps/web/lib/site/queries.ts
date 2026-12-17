'use client';

import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../api/api-error';
import { siteApi } from '../api/site';

export const siteKeys = {
  all: ['site'] as const,
  courses: ['site', 'courses'] as const,
  course: (code: string) => ['site', 'courses', code] as const,
  freeClasses: ['site', 'free-classes'] as const,
  class: (classId: string) => ['site', 'classes', classId] as const,
};

const noRetryOn404 = (failures: number, error: Error) =>
  !(error instanceof ApiError && error.status === 404) && failures < 1;

export function useCourses() {
  return useQuery({ queryKey: siteKeys.courses, queryFn: () => siteApi().listCourses() });
}

export function useCourse(code: string) {
  return useQuery({
    queryKey: siteKeys.course(code),
    queryFn: () => siteApi().getCourse(code),
    retry: noRetryOn404,
  });
}

export function useFreeClasses() {
  return useQuery({ queryKey: siteKeys.freeClasses, queryFn: () => siteApi().listFreeClasses() });
}

export function usePublicClass(classId: string) {
  return useQuery({
    queryKey: siteKeys.class(classId),
    queryFn: () => siteApi().getClass(classId),
    retry: noRetryOn404,
  });
}
