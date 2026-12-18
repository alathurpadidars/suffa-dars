import type { Account } from '@suffa/contracts/account';
import type { EnrolByHandRequest, Enrolment } from '@suffa/contracts/admissions';
import type {
  AuditPage,
  ListAuditQuery,
  ListStaffEnrolmentsQuery,
  ListStaffPaymentsQuery,
  ListUsersQuery,
  StaffEnrolmentPage,
  StaffPayment,
  StaffPaymentPage,
  UserDetail,
  UserPage,
} from '@suffa/contracts/staff';
import { apiBaseUrl } from './mode';
import { createHttpStaffApi } from './staff.http';

/** A list query without the page size, which has a default; `cursor` asks for the next page. */
type Query<T> = Partial<T>;

/**
 * The super admin's admissions screens (#39): users, enrolments, payments,
 * enrol by hand and the audit log (@suffa/contracts/staff, admissions).
 *
 * The API decides what each staff member sees: without `women_track.view` a
 * women's-track student is never listed and answers 404 by id (AGENTS.md rule
 * 6). Use `account().permissions` only to show or hide buttons.
 *
 * Like StudentApi it always calls the SUFFA API, also in `next dev`. Every
 * method throws ApiError on failure.
 */
export interface StaffApi {
  /** The signed-in staff member, with their permission codes. */
  account(): Promise<Account>;
  users(query?: Query<ListUsersQuery>): Promise<UserPage>;
  user(userId: string): Promise<UserDetail>;
  enrolments(query?: Query<ListStaffEnrolmentsQuery>): Promise<StaffEnrolmentPage>;
  /** Needs `enrolment.manage`. Written to the audit log by the API. */
  enrolByHand(request: EnrolByHandRequest): Promise<Enrolment>;
  payments(query?: Query<ListStaffPaymentsQuery>): Promise<StaffPaymentPage>;
  payment(paymentId: string): Promise<StaffPayment>;
  audit(query?: Query<ListAuditQuery>): Promise<AuditPage>;
}

let instance: StaffApi | undefined;

/** One per browser tab: it keeps the CSRF token in memory only. Client code only. */
export function staffApi(): StaffApi {
  instance ??= createHttpStaffApi(apiBaseUrl());
  return instance;
}
