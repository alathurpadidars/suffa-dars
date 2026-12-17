import { z } from 'zod';
import { AmountMinor, Currency, Track } from './common';
import { CourseRef } from './students';

// ---------------------------------------------------------------------------
// Payments, read only. Owner: payments module (seat C). Status: PROPOSED.
//
// A payment exists only after Razorpay's verified webhook says it was captured
// (CLAUDE.md rule 5). Nothing here can mark a payment paid.
//
// Endpoints (proposed):
//   GET /v1/admin/payments      -> ListAdminPaymentsResponse   payment.view
//   GET /v1/me/receipts         replaced by GET /v1/me/payments in ./admissions (#21)
// Women's-track students' payments follow the rule in ./students.
// ---------------------------------------------------------------------------

/** @deprecated Use `PaymentStatus` in ./admissions (#21): "captured" is "paid" there. */
export const PaymentStatus = z.enum(['captured', 'refunded']);
export type PaymentStatus = z.infer<typeof PaymentStatus>;

export const PaymentMethod = z.enum(['upi', 'card', 'netbanking', 'wallet', 'other']);
export type PaymentMethod = z.infer<typeof PaymentMethod>;

/** Staff list. #34 rebuilds it from `Payment` in ./admissions. */
export const AdminPayment = z.object({
  id: z.uuid(),
  student: z.object({ id: z.uuid(), fullName: z.string(), track: Track }),
  course: CourseRef,
  amountMinor: AmountMinor,
  currency: Currency,
  method: PaymentMethod,
  status: PaymentStatus,
  capturedAt: z.iso.datetime(),
  /** Sequential per financial year (docs/06 receipts). */
  receiptNo: z.string(),
});
export type AdminPayment = z.infer<typeof AdminPayment>;

export const ListAdminPaymentsResponse = z.object({ items: z.array(AdminPayment) });
export type ListAdminPaymentsResponse = z.infer<typeof ListAdminPaymentsResponse>;

/** A receipt as the student sees it. @deprecated Use `Payment` in ./admissions (#21). */
export const Receipt = AdminPayment.omit({ student: true });
export type Receipt = z.infer<typeof Receipt>;

/** @deprecated Use `ListPaymentsResponse` in ./admissions (GET /v1/me/payments, #21). */
export const ListReceiptsResponse = z.object({ items: z.array(Receipt) });
export type ListReceiptsResponse = z.infer<typeof ListReceiptsResponse>;
