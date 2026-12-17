import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { eq } from '@suffa/db/orm';

// The users module's own tables: users, roles, permissions, role_permissions,
// user_roles (packages/db/src/schema/identity.ts).

const { users } = schema;

export type UserRow = typeof users.$inferSelect;

export async function findUserById(db: Db, id: string): Promise<UserRow | undefined> {
  const [row] = await db.select().from(users).where(eq(users.id, id));
  return row;
}
