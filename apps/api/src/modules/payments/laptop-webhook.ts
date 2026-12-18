import { createHmac, randomUUID } from 'node:crypto';
import type { Db } from '@suffa/db';
import { findPayment, listWaitingOrders, type PaymentRow } from './repository';

// DEVELOPMENT ONLY (pnpm pay:confirm, apps/api/src/cli/pay-confirm.ts).
//
// Razorpay's server cannot reach a laptop, so after a test payment in Checkout
// the webhook never arrives and the payment stays "pending". These helpers build
// the same `payment.captured` notification Razorpay would send, signed with the
// developer's own TEST webhook secret, for the laptop's API to check like any
// other. The API's rule is unchanged: only a verified webhook marks a payment
// paid (AGENTS.md rule 5).

/** A payment that can be confirmed: Razorpay, still pending, with its order. */
export type WaitingOrder = Pick<PaymentRow, 'id' | 'amountMinor' | 'currency' | 'createdAt'> & {
  providerOrderId: string;
};

const waiting = (row: PaymentRow | undefined): row is PaymentRow & { providerOrderId: string } =>
  row?.provider === 'razorpay' && row.status === 'pending' && row.providerOrderId !== null;

/** The payment to confirm, or why it cannot be confirmed, in plain words. */
export async function findWaitingOrder(
  db: Db,
  paymentId: string,
): Promise<WaitingOrder | { problem: string }> {
  const row = /^[0-9a-f-]{36}$/i.test(paymentId) ? await findPayment(db, paymentId) : undefined;
  if (!row) return { problem: `No payment has the id ${paymentId}.` };
  if (row.provider !== 'razorpay') return { problem: 'It is not a Razorpay payment.' };
  if (row.status !== 'pending') return { problem: `It is already ${row.status}.` };
  if (!waiting(row)) return { problem: 'Razorpay Checkout was never opened for it.' };
  return row;
}

/** The newest payments waiting for their webhook, to choose from. */
export async function newestWaitingOrders(db: Db, limit = 5): Promise<WaitingOrder[]> {
  return (await listWaitingOrders(db, limit)).filter(waiting);
}

/** Razorpay's `payment.captured` notification for the order, signed as Razorpay signs it. */
export function capturedWebhook(order: WaitingOrder, webhookSecret: string) {
  const body = JSON.stringify({
    entity: 'event',
    event: 'payment.captured',
    payload: {
      payment: {
        entity: {
          id: `pay_laptop_${randomUUID().replaceAll('-', '').slice(0, 14)}`,
          order_id: order.providerOrderId,
          amount: order.amountMinor,
          currency: order.currency,
          status: 'captured',
          method: 'upi',
        },
      },
    },
  });
  return {
    body,
    headers: {
      'content-type': 'application/json',
      'x-razorpay-event-id': `evt_laptop_${randomUUID()}`,
      'x-razorpay-signature': createHmac('sha256', webhookSecret).update(body).digest('hex'),
    },
  };
}
