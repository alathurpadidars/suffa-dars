import { z } from 'zod';
import { Consent, Enrolment, EnrolmentStatus, Payment, PaymentStatus } from './admissions';
import { Gender, Track } from './common';

// ---------------------------------------------------------------------------
// Staff lists for the super admin (#34; screens in #39). Status: DRAFT, for
// the lead's review in #34. Words: docs/glossary.md.
//
// Every list is newest first, with cursor paging (docs/04-architecture.md):
// `?limit=` (1-100, default 25) and `?cursor=` (the `nextCursor` of the page
// before; null on the last page). Each list answers only what the signed-in
// staff member may see: women's-track rows only with `women_track.view`
// (AGENTS.md rule 6); a hidden record by id answers 404.
//
//   GET /v1/admin/audit            ListAuditQuery -> AuditPage   (audit.view)
//   GET /v1/admin/users            ListUsersQuery -> UserPage    (student.view)
//   GET /v1/admin/users/{userId}   -> UserDetail                 (student.view)
//   GET /v1/admin/enrolments       ListStaffEnrolmentsQuery -> StaffEnrolmentPage (student.view)
//   GET /v1/admin/payments         ListStaffPaymentsQuery -> StaffPaymentPage     (payment.view)
//   GET /v1/admin/payments/{paymentId} -> StaffPayment                            (payment.view)
//
// Reading a women's-track person's data writes an audit line (docs/02 §2).
// ---------------------------------------------------------------------------

export const PAGE_LIMIT_MAX = 100;

export const PageQuery = z.object({
  limit: z.coerce.number().int().min(1).max(PAGE_LIMIT_MAX).default(25),
  /** The `nextCursor` of the page before. */
  cursor: z.uuid().optional(),
});
export type PageQuery = z.infer<typeof PageQuery>;

/** One page of a list: `nextCursor` asks for the next one; null on the last page. */
export const pageOf = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.uuid().nullable() });

/** A person in a staff list: a student, or the staff member who acted. */
export const PersonRef = z.object({
  id: z.uuid(),
  /** Null until the sign-up form is filled in. */
  fullName: z.string().nullable(),
  track: Track.nullable(),
});
export type PersonRef = z.infer<typeof PersonRef>;

// ---- Audit log ------------------------------------------------------------

/** One line of the audit log: who did what to which record. */
export const AuditEntry = z.object({
  id: z.uuid(),
  /** The staff member; null for the system itself (a job, Razorpay's webhook). */
  actor: z.object({ id: z.uuid(), fullName: z.string().nullable() }).nullable(),
  /** `<module>.<verb>`, e.g. `enrolment.created_by_hand`. */
  action: z.string(),
  entityType: z.string(),
  entityId: z.string().nullable(),
  /** Extra facts, such as the reason staff gave. */
  meta: z.record(z.string(), z.unknown()),
  createdAt: z.iso.datetime(),
});
export type AuditEntry = z.infer<typeof AuditEntry>;

export const ListAuditQuery = PageQuery.extend({
  /** Exactly this action, e.g. `enrolment.created_by_hand`. */
  action: z.string().max(64).optional(),
  /** Lines about one record: both together, e.g. `enrolment` and its id. */
  entityType: z.string().max(32).optional(),
  entityId: z.string().max(64).optional(),
  /** Lines written by one staff member. */
  actorUserId: z.uuid().optional(),
});
export type ListAuditQuery = z.infer<typeof ListAuditQuery>;

export const AuditPage = pageOf(AuditEntry);
export type AuditPage = z.infer<typeof AuditPage>;

// ---- Users (students and staff) --------------------------------------------

export const UserStatus = z.enum(['active', 'suspended', 'deleted']);
export type UserStatus = z.infer<typeof UserStatus>;

/** A person as staff see them in the users list. Null fields are not filled in yet. */
export const UserSummary = z.object({
  id: z.uuid(),
  fullName: z.string().nullable(),
  gender: Gender.nullable(),
  track: Track.nullable(),
  /** From sign-in: the phone number (E.164) or the email address. */
  phone: z.string().nullable(),
  email: z.string().nullable(),
  whatsapp: z.string().nullable(),
  /** ISO 3166-1 alpha-2, e.g. IN or AE. */
  country: z.string().nullable(),
  status: UserStatus,
  /** True once the sign-up form (name, gender, country) is filled in. */
  profileComplete: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type UserSummary = z.infer<typeof UserSummary>;

/** One person: the summary, where they live, their consents and roles. */
export const UserDetail = UserSummary.extend({
  state: z.string().nullable(),
  district: z.string().nullable(),
  place: z.string().nullable(),
  /** The latest version agreed to, for each policy. */
  consents: z.array(Consent),
  /** Role codes, e.g. student, finance (for display only: code checks permissions). */
  roles: z.array(z.string()),
});
export type UserDetail = z.infer<typeof UserDetail>;

export const ListUsersQuery = PageQuery.extend({
  /** Part of a name, email address or phone number. */
  q: z.string().trim().min(2).max(80).optional(),
  track: Track.optional(),
});
export type ListUsersQuery = z.infer<typeof ListUsersQuery>;

export const UserPage = pageOf(UserSummary);
export type UserPage = z.infer<typeof UserPage>;

// ---- Enrolments -----------------------------------------------------------

/** An enrolment with its student, for the staff list. */
export const StaffEnrolment = z.object({ student: PersonRef, enrolment: Enrolment });
export type StaffEnrolment = z.infer<typeof StaffEnrolment>;

export const ListStaffEnrolmentsQuery = PageQuery.extend({
  status: EnrolmentStatus.optional(),
  courseId: z.uuid().optional(),
  /** One person's enrolments (from the users list). */
  userId: z.uuid().optional(),
});
export type ListStaffEnrolmentsQuery = z.infer<typeof ListStaffEnrolmentsQuery>;

export const StaffEnrolmentPage = pageOf(StaffEnrolment);
export type StaffEnrolmentPage = z.infer<typeof StaffEnrolmentPage>;

// ---- Payments -------------------------------------------------------------

/** A payment with its student and Razorpay's ids, for finance. */
export const StaffPayment = z.object({
  student: PersonRef,
  payment: Payment,
  /** Razorpay's order (order_…) and payment (pay_…) ids, to find it in Razorpay's dashboard. */
  providerOrderId: z.string().nullable(),
  providerPaymentId: z.string().nullable(),
});
export type StaffPayment = z.infer<typeof StaffPayment>;

export const ListStaffPaymentsQuery = PageQuery.extend({
  status: PaymentStatus.optional(),
  userId: z.uuid().optional(),
  /** Part of a receipt number, or of a Razorpay order or payment id. */
  q: z.string().trim().min(3).max(64).optional(),
});
export type ListStaffPaymentsQuery = z.infer<typeof ListStaffPaymentsQuery>;

export const StaffPaymentPage = pageOf(StaffPayment);
export type StaffPaymentPage = z.infer<typeof StaffPaymentPage>;
