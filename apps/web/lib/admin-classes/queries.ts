'use client';

import type { AdminClass, SaveAdminClassRequest } from '@suffa/contracts/media';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminClassesApi } from '../api/admin-classes';
import { ApiError } from '../api/api-error';
import { upsertClass } from './list';

/** Cache keys. Overview and Classes share `classes`, so they always agree. */
export const adminQueryKeys = {
  all: ['admin'] as const,
  classes: ['admin', 'classes'] as const,
  class: (classId: string) => ['admin', 'classes', classId] as const,
  subjects: ['admin', 'subjects'] as const,
};

export function useAdminClasses() {
  return useQuery({
    queryKey: adminQueryKeys.classes,
    queryFn: () => adminClassesApi().listClasses(),
  });
}

export function useAdminClass(classId: string) {
  return useQuery({
    queryKey: adminQueryKeys.class(classId),
    queryFn: () => adminClassesApi().getClass(classId),
    // A missing class will not appear by asking again.
    retry: (failures, error) =>
      !(error instanceof ApiError && error.status === 404) && failures < 1,
  });
}

export function useSubjectOptions() {
  return useQuery({
    queryKey: adminQueryKeys.subjects,
    queryFn: () => adminClassesApi().listSubjects(),
    staleTime: 5 * 60_000,
  });
}

export function useSaveAdminClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { classId: string | null; request: SaveAdminClassRequest }) =>
      input.classId
        ? adminClassesApi().updateClass(input.classId, input.request)
        : adminClassesApi().createClass(input.request),
    onSuccess: (saved) => {
      queryClient.setQueryData(adminQueryKeys.class(saved.id), saved);
      queryClient.setQueryData<AdminClass[]>(adminQueryKeys.classes, (items) =>
        items ? upsertClass(items, saved) : items,
      );
      // Ask the API again in the background, so Overview and Classes match it exactly,
      // and refresh what students see (free classes, My learning).
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.classes, exact: true });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      void queryClient.invalidateQueries({ queryKey: ['site'] });
      void queryClient.invalidateQueries({ queryKey: ['learn'] });
    },
  });
}
