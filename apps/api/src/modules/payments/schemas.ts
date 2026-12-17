// The payments module's request and response schemas, from packages/contracts.
import { z } from 'zod';

export {
  AdmissionsProblemCode,
  CheckoutResultRequest,
  ListPaymentsResponse,
  Payment,
  type PaymentStatus,
  StartPaymentResponse,
} from '@suffa/contracts/admissions';
export { ListStaffPaymentsQuery, StaffPayment, StaffPaymentPage } from '@suffa/contracts/staff';

/** Problems only Razorpay's server sees (not part of the contract). */
export const WebhookProblemCode = {
  signatureBad: 'WEBHOOK_SIGNATURE_BAD',
  invalid: 'WEBHOOK_INVALID',
} as const;

/**
 * The parts of a Razorpay webhook we read (docs: razorpay.com/docs/webhooks).
 * Everything else, the payer's contact details included, is ignored.
 */
export const RazorpayWebhook = z.object({
  event: z.string(),
  payload: z.object({
    payment: z
      .object({
        entity: z.object({
          id: z.string(),
          order_id: z.string().nullable(),
          amount: z.int(),
          currency: z.string(),
          method: z.string().nullish(),
        }),
      })
      .optional(),
  }),
});
export type RazorpayWebhook = z.infer<typeof RazorpayWebhook>;
