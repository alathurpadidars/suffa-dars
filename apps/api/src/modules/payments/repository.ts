import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, desc, eq, sql } from '@suffa/db/orm';

// The payments module's own tables: payments, payment_events, receipt_counters
// (packages/db/src/schema/payments.ts).

const { payments, paymentEvents, receiptCounters } = schema;

export type PaymentRow = typeof payments.$inferSelect;
export type NewPayment = Pick<
  typeof payments.$inferInsert,
  'userId' | 'enrolmentId' | 'courseId' | 'planId' | 'track' | 'amountMinor' | 'provider'
>;

/** A person's payments, newest first. */
export async function listPaymentsOfUser(db: Db, userId: string): Promise<PaymentRow[]> {
  return db
    .select()
    .from(payments)
    .where(eq(payments.userId, userId))
    .orderBy(desc(payments.createdAt));
}

/** One payment, only if it is that person's. */
export async function findPaymentOfUser(
  db: Db,
  userId: string,
  id: string,
): Promise<PaymentRow | undefined> {
  const [row] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.id, id), eq(payments.userId, userId)));
  return row;
}

/** A Razorpay payment of this enrolment still waiting, for the same plan and amount. */
export async function findWaitingPayment(
  db: Db,
  values: { enrolmentId: string; planId: string; amountMinor: number },
): Promise<PaymentRow | undefined> {
  const [row] = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.enrolmentId, values.enrolmentId),
        eq(payments.planId, values.planId),
        eq(payments.amountMinor, values.amountMinor),
        eq(payments.provider, 'razorpay'),
        eq(payments.status, 'pending'),
      ),
    )
    .orderBy(desc(payments.createdAt))
    .limit(1);
  return row;
}

export async function insertPayment(db: Db, values: NewPayment): Promise<PaymentRow> {
  const [row] = await db.insert(payments).values(values).returning();
  if (!row) throw new Error('The payment could not be saved');
  return row;
}

export async function setProviderOrder(db: Db, id: string, orderId: string): Promise<PaymentRow> {
  const [row] = await db
    .update(payments)
    .set({ providerOrderId: orderId })
    .where(eq(payments.id, id))
    .returning();
  if (!row) throw new Error(`Payment ${id} is missing`);
  return row;
}

/** The payment of a provider order, locked until the transaction ends. */
export async function findPaymentByOrder(db: Db, orderId: string): Promise<PaymentRow | undefined> {
  const [row] = await db
    .select()
    .from(payments)
    .where(eq(payments.providerOrderId, orderId))
    .for('update');
  return row;
}

/** Notes a provider event; false when it was noted before (a repeat). */
export async function noteEvent(
  db: Db,
  event: { provider: string; eventId: string; type: string },
): Promise<boolean> {
  const rows = await db
    .insert(paymentEvents)
    .values(event)
    .onConflictDoNothing()
    .returning({ id: paymentEvents.id });
  return rows.length > 0;
}

/** The next receipt number of a financial year: 1, 2, 3 … */
export async function nextReceiptNo(db: Db, financialYear: string): Promise<number> {
  const [row] = await db
    .insert(receiptCounters)
    .values({ financialYear, lastNo: 1 })
    .onConflictDoUpdate({
      target: receiptCounters.financialYear,
      set: { lastNo: sql`${receiptCounters.lastNo} + 1` },
    })
    .returning({ lastNo: receiptCounters.lastNo });
  if (!row) throw new Error('No receipt number');
  return row.lastNo;
}

export async function markPaid(
  db: Db,
  id: string,
  values: { method: string; providerPaymentId: string; paidAt: Date; receiptNo: string },
): Promise<void> {
  await db
    .update(payments)
    .set({ ...values, status: 'paid' })
    .where(eq(payments.id, id));
}
