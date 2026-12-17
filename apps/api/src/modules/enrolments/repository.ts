import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, desc, eq, inArray, type SQL } from '@suffa/db/orm';
import { afterCursor, newestFirst } from '../../core/paging';

// The enrolments module's own tables: enrolments, enrolment_subjects
// (packages/db/src/schema/enrolments.ts).

const { enrolments, enrolmentSubjects } = schema;

export type EnrolmentRow = typeof enrolments.$inferSelect;
export type EnrolmentWithSubjects = EnrolmentRow & { subjectIds: string[] };

const LIVE = ['pending_payment', 'active', 'suspended'];

/** A person's place in a course that has not ended, if any. */
export async function findLiveEnrolment(
  db: Db,
  userId: string,
  courseId: string,
): Promise<EnrolmentRow | undefined> {
  const [row] = await db
    .select()
    .from(enrolments)
    .where(
      and(
        eq(enrolments.userId, userId),
        eq(enrolments.courseId, courseId),
        inArray(enrolments.status, LIVE),
      ),
    );
  return row;
}

/** One enrolment by id; with `userId`, only if it is that person's. */
export async function findEnrolment(
  db: Db,
  id: string,
  userId?: string,
): Promise<EnrolmentRow | undefined> {
  const [row] = await db
    .select()
    .from(enrolments)
    .where(and(eq(enrolments.id, id), userId ? eq(enrolments.userId, userId) : undefined))
    .for('update');
  return row;
}

async function withSubjects(db: Db, rows: EnrolmentRow[]): Promise<EnrolmentWithSubjects[]> {
  if (rows.length === 0) return [];
  const links = await db
    .select()
    .from(enrolmentSubjects)
    .where(
      inArray(
        enrolmentSubjects.enrolmentId,
        rows.map((row) => row.id),
      ),
    );
  return rows.map((row) => ({
    ...row,
    subjectIds: links.filter((link) => link.enrolmentId === row.id).map((link) => link.subjectId),
  }));
}

/** One enrolment with its subjects, if it exists. */
export async function findEnrolmentWithSubjects(
  db: Db,
  id: string,
): Promise<EnrolmentWithSubjects | undefined> {
  const rows = await db.select().from(enrolments).where(eq(enrolments.id, id));
  return (await withSubjects(db, rows))[0];
}

/** A person's enrolments, newest first. */
export async function listEnrolmentsOfUser(
  db: Db,
  userId: string,
): Promise<EnrolmentWithSubjects[]> {
  const rows = await db
    .select()
    .from(enrolments)
    .where(eq(enrolments.userId, userId))
    .orderBy(desc(enrolments.createdAt));
  return withSubjects(db, rows);
}

export type NewEnrolment = Pick<
  typeof enrolments.$inferInsert,
  'userId' | 'courseId' | 'batchId' | 'planId' | 'track'
>;

/** A new pending enrolment with its subjects. */
export async function insertEnrolment(
  db: Db,
  values: NewEnrolment,
  subjectIds: readonly string[],
): Promise<EnrolmentWithSubjects> {
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(enrolments).values(values).returning();
    if (!row) throw new Error('The enrolment could not be saved');
    await tx
      .insert(enrolmentSubjects)
      .values(subjectIds.map((subjectId) => ({ enrolmentId: row.id, subjectId })));
    return { ...row, subjectIds: [...subjectIds] };
  });
}

/** Changes the batch, plan and subjects of an enrolment still waiting for payment. */
export async function updatePendingEnrolment(
  db: Db,
  id: string,
  values: { batchId: string; planId: string },
  subjectIds: readonly string[],
): Promise<EnrolmentWithSubjects | undefined> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(enrolments)
      .set(values)
      .where(and(eq(enrolments.id, id), eq(enrolments.status, 'pending_payment')))
      .returning();
    if (!row) return undefined;
    await tx.delete(enrolmentSubjects).where(eq(enrolmentSubjects.enrolmentId, id));
    await tx
      .insert(enrolmentSubjects)
      .values(subjectIds.map((subjectId) => ({ enrolmentId: id, subjectId })));
    return { ...row, subjectIds: [...subjectIds] };
  });
}

/** Makes a pending enrolment active: paid (with the plan paid for), or enrolled by hand. */
export async function activateEnrolment(
  db: Db,
  id: string,
  values: { source: string; accessUntil: Date; activatedAt: Date; planId?: string },
): Promise<EnrolmentRow | undefined> {
  const [row] = await db
    .update(enrolments)
    .set({ ...values, status: 'active' })
    .where(and(eq(enrolments.id, id), eq(enrolments.status, 'pending_payment')))
    .returning();
  return row;
}

/** Moves the end of the paid months of a live enrolment (a renewal). */
export async function extendEnrolment(db: Db, id: string, accessUntil: Date): Promise<void> {
  await db
    .update(enrolments)
    .set({ accessUntil })
    .where(and(eq(enrolments.id, id), inArray(enrolments.status, ['active', 'suspended'])));
}

/**
 * One page of enrolments for staff, newest first, plus one row to tell whether
 * there is a next page. `visible` is the women's-track rule (trackFilter).
 */
export async function listEnrolmentsForStaff(
  db: Db,
  query: { status?: string; courseId?: string; userId?: string; limit: number; cursor?: string },
  visible: SQL | undefined,
): Promise<EnrolmentWithSubjects[]> {
  const rows = await db
    .select()
    .from(enrolments)
    .where(
      and(
        query.status ? eq(enrolments.status, query.status) : undefined,
        query.courseId ? eq(enrolments.courseId, query.courseId) : undefined,
        query.userId ? eq(enrolments.userId, query.userId) : undefined,
        visible,
        afterCursor(enrolments.id, query.cursor),
      ),
    )
    .orderBy(...newestFirst(enrolments.id))
    .limit(query.limit + 1);
  return withSubjects(db, rows);
}
