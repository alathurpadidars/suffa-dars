import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, eq } from '@suffa/db/orm';

// The notifications module's own table: email_deliveries
// (packages/db/src/schema/notifications.ts).

const { emailDeliveries } = schema;

export type DeliveryKind = 'receipt' | 'welcome';

/** Claims one email; false when it was claimed before (the email goes out once). */
export async function claimDelivery(
  db: Db,
  delivery: { kind: DeliveryKind; entityId: string; userId: string },
): Promise<boolean> {
  const rows = await db
    .insert(emailDeliveries)
    .values(delivery)
    .onConflictDoNothing()
    .returning({ id: emailDeliveries.id });
  return rows.length > 0;
}

export async function finishDelivery(
  db: Db,
  kind: DeliveryKind,
  entityId: string,
  status: 'sent' | 'failed' | 'no_address',
): Promise<void> {
  await db
    .update(emailDeliveries)
    .set({ status })
    .where(and(eq(emailDeliveries.kind, kind), eq(emailDeliveries.entityId, entityId)));
}
