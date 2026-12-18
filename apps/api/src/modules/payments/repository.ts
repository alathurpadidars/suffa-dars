import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, desc, eq } from '@suffa/db/orm';

// The payments module's own tables: payments, payment_events, receipt_counters
// (packages/db/src/schema/payments.ts).

const { payments } = schema;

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
