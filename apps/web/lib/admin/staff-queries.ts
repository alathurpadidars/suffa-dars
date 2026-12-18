'use client';

import { useQuery } from '@tanstack/react-query';
import { apiMode } from '../api/mode';
import { staffApi } from '../api/staff';

// The super admin's calls to the SUFFA API (StaffApi, lib/api/staff.ts; issue #39).

export const staffKeys = {
  all: ['staff'] as const,
  account: ['staff', 'account'] as const,
};

/**
 * The signed-in staff member and their permission codes (GET /v1/me/account). Asked only
 * when the screens use the API: with NEXT_PUBLIC_API_MODE=mock the admin runs on the
 * browser's sample data and promises to send nothing to the API.
 */
export function useStaffAccount() {
  return useQuery({
    queryKey: staffKeys.account,
    queryFn: () => staffApi().account(),
    enabled: apiMode() === 'http',
    // A refusal (signed out, 401) will not change by asking again at once.
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

/** The permission codes, or null while they are not known (see visibleNav, lib/admin/nav.ts). */
export function useStaffPermissions(): readonly string[] | null {
  return useStaffAccount().data?.permissions ?? null;
}
