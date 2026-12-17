import { eq, sql } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import type { Database } from '../src/client';
import { permissions, rolePermissions, roles, userRoles, users } from '../src/schema';
import { DEMO_USERS, PERMISSIONS, ROLES, seed } from '../src/seed';
import { createTestDatabase } from '../src/testing';

let database: Database | undefined;
afterEach(async () => {
  await database?.close();
  database = undefined;
});

describe('migrations and seed', () => {
  it('apply to an empty database', async () => {
    database = await createTestDatabase();
    const { db } = database;
    expect(await db.$count(permissions)).toBe(Object.keys(PERMISSIONS).length);
    expect(await db.$count(roles)).toBe(ROLES.length);
    expect(await db.$count(users)).toBe(DEMO_USERS.length);
  });

  it('can run again without duplicating anything', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const before = await db.$count(rolePermissions);
    await seed(db, { demo: true });
    await seed(db, { demo: true });
    expect(await db.$count(rolePermissions)).toBe(before);
    expect(await db.$count(userRoles)).toBe(
      DEMO_USERS.reduce((sum, person) => sum + person.roles.length, 0),
    );
  });

  it('puts a system role back in line with the list', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const [support] = await db.select().from(roles).where(eq(roles.code, 'support'));
    if (!support) throw new Error('support role missing');
    await db
      .insert(rolePermissions)
      .values({ roleId: support.id, permissionCode: 'system.manage' });
    await seed(db, { demo: false });
    const codes = await db
      .select({ code: rolePermissions.permissionCode })
      .from(rolePermissions)
      .where(eq(rolePermissions.roleId, support.id));
    expect(codes.map((c) => c.code).sort()).toEqual(['payment.view', 'student.view']);
  });

  it('gives the super admin every permission and nobody else women_track.view by default', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const holders = await db
      .select({ role: roles.code })
      .from(rolePermissions)
      .innerJoin(roles, eq(roles.id, rolePermissions.roleId))
      .where(eq(rolePermissions.permissionCode, 'women_track.view'));
    expect(holders.map((h) => h.role).sort()).toEqual(['super_admin', 'women_track_access']);
  });
});

describe('users', () => {
  it('takes the track from gender', async () => {
    database = await createTestDatabase({ seeded: false });
    const { db } = database;
    const [woman] = await db
      .insert(users)
      .values({ firebaseUid: 'a', gender: 'female' })
      .returning({ track: users.track });
    const [unknown] = await db
      .insert(users)
      .values({ firebaseUid: 'b' })
      .returning({ track: users.track });
    expect(woman?.track).toBe('women');
    expect(unknown?.track).toBeNull();
  });

  it('refuses a bad gender, phone number or locale', async () => {
    database = await createTestDatabase({ seeded: false });
    const { db } = database;
    await expect(db.insert(users).values({ firebaseUid: 'a', gender: 'other' })).rejects.toThrow();
    await expect(
      db.insert(users).values({ firebaseUid: 'b', phoneE164: '0501234567' }),
    ).rejects.toThrow();
    await expect(db.insert(users).values({ firebaseUid: 'c', locale: 'fr' })).rejects.toThrow();
  });

  it('treats email addresses that differ only in case as the same', async () => {
    database = await createTestDatabase({ seeded: false });
    const { db } = database;
    await db.insert(users).values({ firebaseUid: 'a', email: 'Someone@Suffa.test' });
    await expect(
      db.insert(users).values({ firebaseUid: 'b', email: 'someone@suffa.test' }),
    ).rejects.toThrow();
  });

  it('makes ids that sort by time (UUID v7)', async () => {
    database = await createTestDatabase({ seeded: false });
    const { db } = database;
    const [first] = await db.insert(users).values({ firebaseUid: 'a' }).returning();
    const [second] = await db.insert(users).values({ firebaseUid: 'b' }).returning();
    expect(first?.id.charAt(14)).toBe('7');
    expect((first?.id ?? '') < (second?.id ?? '')).toBe(true);
  });
});

describe('user roles', () => {
  it('needs a scope id exactly when the scope is not global', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const [user] = await db.select().from(users).limit(1);
    const [role] = await db.select().from(roles).where(eq(roles.code, 'teacher'));
    if (!user || !role) throw new Error('seed missing');
    await expect(
      db.insert(userRoles).values({ userId: user.id, roleId: role.id, scopeType: 'subject' }),
    ).rejects.toThrow();
    await expect(
      db.insert(userRoles).values({
        userId: user.id,
        roleId: role.id,
        scopeType: 'global',
        scopeId: sql`gen_random_uuid()` as unknown as string,
      }),
    ).rejects.toThrow();
  });

  it('does not give the same global role twice', async () => {
    database = await createTestDatabase();
    const { db } = database;
    const [user] = await db.select().from(users).where(eq(users.firebaseUid, 'demo-teacher'));
    const [role] = await db.select().from(roles).where(eq(roles.code, 'teacher'));
    if (!user || !role) throw new Error('seed missing');
    await expect(
      db.insert(userRoles).values({ userId: user.id, roleId: role.id, scopeType: 'global' }),
    ).rejects.toThrow();
  });
});
