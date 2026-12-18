import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, desc, eq, ilike, inArray, or, type SQL } from '@suffa/db/orm';
import { afterCursor, newestFirst } from '../../core/paging';

// The users module's own tables: users, roles, permissions, role_permissions,
// user_roles, consents (packages/db/src/schema/identity.ts).

const { users, consents, roles, userRoles } = schema;

export type UserRow = typeof users.$inferSelect;
export type ConsentRow = typeof consents.$inferSelect;

export async function findUserById(db: Db, id: string): Promise<UserRow | undefined> {
  const [row] = await db.select().from(users).where(eq(users.id, id));
  return row;
}

/** Names and tracks of people by id, for staff lists of other modules. */
export async function findPeople(db: Db, ids: readonly string[]) {
  if (ids.length === 0) return [];
  return db
    .select({ id: users.id, fullName: users.displayName, track: users.track })
    .from(users)
    .where(inArray(users.id, [...new Set(ids)]));
}

export type ProfileFields = Pick<
  UserRow,
  'displayName' | 'gender' | 'country' | 'state' | 'district' | 'place' | 'whatsappE164'
>;

/**
 * Saves the sign-up form. The gender is written only while it is still empty,
 * in the same statement, so two requests at once can't both set it.
 */
export async function saveProfile(
  db: Db,
  id: string,
  fields: ProfileFields,
): Promise<UserRow | undefined> {
  const [row] = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(users).where(eq(users.id, id)).for('update');
    if (!current) return [];
    const { gender, ...rest } = fields;
    return tx
      .update(users)
      .set({ ...rest, ...(current.gender === null ? { gender } : {}) })
      .where(eq(users.id, id))
      .returning();
  });
  return row;
}

/** Every agreement of a person, newest first. */
export function listConsents(db: Db, userId: string): Promise<ConsentRow[]> {
  return db
    .select()
    .from(consents)
    .where(eq(consents.userId, userId))
    .orderBy(desc(consents.acceptedAt));
}

/** Keeps an agreement; the same policy and version again changes nothing. */
export async function addConsent(
  db: Db,
  consent: { userId: string; policy: string; version: string; ip: string | null },
): Promise<{ row: ConsentRow; created: boolean }> {
  const [created] = await db.insert(consents).values(consent).onConflictDoNothing().returning();
  if (created) return { row: created, created: true };
  const [existing] = await db
    .select()
    .from(consents)
    .where(
      and(
        eq(consents.userId, consent.userId),
        eq(consents.policy, consent.policy),
        eq(consents.version, consent.version),
      ),
    );
  if (!existing) throw new Error('The consent could not be saved');
  return { row: existing, created: false };
}

/** `%text%` for ILIKE, with the wildcards % and _ in the text taken literally. */
const contains = (text: string) => `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/**
 * One page of people for staff, newest first, plus one row to tell whether
 * there is a next page. `visible` is the women's-track rule (trackFilter).
 */
export async function listUsersForStaff(
  db: Db,
  query: { q?: string; track?: string; limit: number; cursor?: string },
  visible: SQL | undefined,
): Promise<UserRow[]> {
  const pattern = query.q ? contains(query.q) : undefined;
  return db
    .select()
    .from(users)
    .where(
      and(
        pattern
          ? or(
              ilike(users.displayName, pattern),
              ilike(users.email, pattern),
              ilike(users.phoneE164, pattern),
              ilike(users.whatsappE164, pattern),
            )
          : undefined,
        query.track ? eq(users.track, query.track) : undefined,
        visible,
        afterCursor(users.id, query.cursor),
      ),
    )
    .orderBy(...newestFirst(users.id))
    .limit(query.limit + 1);
}

/** The codes of a person's roles, e.g. student, finance. */
export async function listRoleCodes(db: Db, userId: string): Promise<string[]> {
  const rows = await db
    .selectDistinct({ code: roles.code })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(eq(userRoles.userId, userId))
    .orderBy(roles.code);
  return rows.map((row) => row.code);
}
