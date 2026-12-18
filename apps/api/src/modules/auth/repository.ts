import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, desc, eq, gte, isNull, lt, sql } from '@suffa/db/orm';

// The auth module's own table: email_codes (packages/db/src/schema/auth.ts).

const { emailCodes } = schema;

export type EmailCodeRow = typeof emailCodes.$inferSelect;

const DAY_MS = 24 * 60 * 60 * 1000;

/** How many codes were sent to this address since `since`. */
export function countCodesSince(db: Db, email: string, since: Date): Promise<number> {
  return db.$count(emailCodes, and(eq(emailCodes.email, email), gte(emailCodes.createdAt, since)));
}

/**
 * Keeps a new code. Older codes to the same address stop working, and rows
 * older than a day are deleted, so the table only holds recent codes.
 */
export async function saveCode(
  db: Db,
  code: { email: string; codeHash: string; expiresAt: Date },
  now: Date,
) {
  await db.transaction(async (tx) => {
    await tx
      .delete(emailCodes)
      .where(
        and(
          eq(emailCodes.email, code.email),
          lt(emailCodes.createdAt, new Date(now.getTime() - DAY_MS)),
        ),
      );
    await tx
      .update(emailCodes)
      .set({ usedAt: now })
      .where(and(eq(emailCodes.email, code.email), isNull(emailCodes.usedAt)));
    await tx.insert(emailCodes).values({ ...code, createdAt: now });
  });
}

/** The newest code to this address that still works, if any. */
export async function latestUnusedCode(db: Db, email: string): Promise<EmailCodeRow | undefined> {
  const [row] = await db
    .select()
    .from(emailCodes)
    .where(and(eq(emailCodes.email, email), isNull(emailCodes.usedAt)))
    .orderBy(desc(emailCodes.createdAt))
    .limit(1);
  return row;
}

/** Counts one wrong try and returns the new count. */
export async function addWrongTry(db: Db, id: string): Promise<number> {
  const [row] = await db
    .update(emailCodes)
    .set({ attempts: sql`${emailCodes.attempts} + 1` })
    .where(eq(emailCodes.id, id))
    .returning({ attempts: emailCodes.attempts });
  return row?.attempts ?? Number.POSITIVE_INFINITY;
}

/** Marks the code used. False when another request used it first. */
export async function markCodeUsed(db: Db, id: string, now: Date): Promise<boolean> {
  const used = await db
    .update(emailCodes)
    .set({ usedAt: now })
    .where(and(eq(emailCodes.id, id), isNull(emailCodes.usedAt)))
    .returning({ id: emailCodes.id });
  return used.length === 1;
}
