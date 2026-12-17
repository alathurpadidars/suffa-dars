import { schema } from '@suffa/db';
import { and, eq } from '@suffa/db/orm';
import { createTestDatabase } from '@suffa/db/testing';
import { describe, expect, it } from 'vitest';
import { recordAudit } from '../src/core/audit';
import { ApiProblem } from '../src/core/errors';
import { can, hasPermission, loadRequestUser } from '../src/core/permissions';
import { assertTrackVisible, trackFilter, visibleTracks } from '../src/core/track';
import { asDemoUser, sharedTestDatabase } from './helpers';

const { users, roles, userRoles, auditLogs } = schema;

function problemOf(fn: () => void) {
  try {
    fn();
  } catch (err) {
    if (err instanceof ApiProblem) return { status: err.status, code: err.code };
    throw err;
  }
  return null;
}

describe('can()', () => {
  it('answers 401 when nobody is signed in', () => {
    expect(problemOf(() => can(null, 'student.view'))).toEqual({
      status: 401,
      code: 'UNAUTHENTICATED',
    });
  });

  it('answers 403 when the permission is missing', async () => {
    const student = await asDemoUser('demo-student-men');
    expect(problemOf(() => can(student, 'student.view'))).toEqual({
      status: 403,
      code: 'FORBIDDEN',
    });
  });

  it('passes when a role gives the permission', async () => {
    const support = await asDemoUser('demo-support');
    expect(problemOf(() => can(support, 'student.view'))).toBeNull();
    expect(hasPermission(support, 'payment.refund')).toBe(false);
  });

  it('gives the super admin everything', async () => {
    const superAdmin = await asDemoUser('demo-super-admin');
    expect(hasPermission(superAdmin, 'system.manage')).toBe(true);
    expect(hasPermission(superAdmin, 'women_track.view')).toBe(true);
  });
});

describe('scoped and expiring roles', () => {
  async function teacherOfOneSubject(expiresAt: Date | null = null) {
    const database = await createTestDatabase();
    const { db } = database;
    const [teacherRole] = await db.select().from(roles).where(eq(roles.code, 'teacher'));
    const [person] = await db
      .insert(users)
      .values({ firebaseUid: 'scoped-teacher', gender: 'male' })
      .returning();
    if (!teacherRole || !person) throw new Error('seed missing');
    const subjectId = '0193f1c2-0000-7000-8000-000000000001';
    await db.insert(userRoles).values({
      userId: person.id,
      roleId: teacherRole.id,
      scopeType: 'subject',
      scopeId: subjectId,
      expiresAt,
    });
    const user = await loadRequestUser(db, { id: person.id });
    await database.close();
    return { user, subjectId };
  }

  it('counts a subject role only inside that subject', async () => {
    const { user, subjectId } = await teacherOfOneSubject();
    expect(hasPermission(user, 'doubt.answer', { subjectId })).toBe(true);
    expect(
      hasPermission(user, 'doubt.answer', { subjectId: '0193f1c2-0000-7000-8000-000000000002' }),
    ).toBe(false);
    expect(hasPermission(user, 'doubt.answer')).toBe(false);
  });

  it('ignores a role that has expired', async () => {
    const { user, subjectId } = await teacherOfOneSubject(new Date('2026-01-01T00:00:00Z'));
    expect(user?.grants).toEqual([]);
    expect(hasPermission(user, 'doubt.answer', { subjectId })).toBe(false);
  });

  it('gives a suspended account no permissions', async () => {
    const database = await createTestDatabase();
    const { db } = database;
    await db.update(users).set({ status: 'suspended' }).where(eq(users.firebaseUid, 'demo-admin'));
    const admin = await loadRequestUser(db, { firebaseUid: 'demo-admin' });
    await database.close();
    expect(admin?.grants.length).toBeGreaterThan(0);
    expect(hasPermission(admin, 'user.manage')).toBe(false);
  });

  it('treats a deleted account as nobody', async () => {
    const database = await createTestDatabase();
    const { db } = database;
    await db.update(users).set({ status: 'deleted' }).where(eq(users.firebaseUid, 'demo-admin'));
    expect(await loadRequestUser(db, { firebaseUid: 'demo-admin' })).toBeNull();
    await database.close();
  });
});

describe("women's track", () => {
  it('is hidden from staff without women_track.view', async () => {
    const support = await asDemoUser('demo-support');
    expect(visibleTracks(support)).toEqual(['men']);
    const { db } = await sharedTestDatabase();
    const seen = await db
      .select({ email: users.email, track: users.track })
      .from(users)
      .where(and(trackFilter(users.track, support)));
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((row) => row.track === 'men')).toBe(true);
  });

  it("is visible to staff with the women's track access role", async () => {
    const supportWomen = await asDemoUser('demo-support-women');
    expect(visibleTracks(supportWomen)).toEqual(['men', 'women']);
    expect(trackFilter(users.track, supportWomen)).toBeUndefined();
    const { db } = await sharedTestDatabase();
    const seen = await db.select({ track: users.track }).from(users);
    expect(seen.some((row) => row.track === 'women')).toBe(true);
  });

  it('answers 404, not 403, for one hidden record', async () => {
    const support = await asDemoUser('demo-support');
    expect(problemOf(() => assertTrackVisible(support, 'women'))).toEqual({
      status: 404,
      code: 'NOT_FOUND',
    });
    expect(problemOf(() => assertTrackVisible(support, null))).toEqual({
      status: 404,
      code: 'NOT_FOUND',
    });
    expect(problemOf(() => assertTrackVisible(support, 'men'))).toBeNull();
  });
});

describe('audit log', () => {
  it('records who did what', async () => {
    const database = await createTestDatabase();
    const admin = await loadRequestUser(database.db, { firebaseUid: 'demo-admin' });
    await recordAudit(database.db, {
      actorUserId: admin?.id ?? null,
      action: 'enrolment.created_by_hand',
      entityType: 'enrolment',
      entityId: 'e-1',
      ip: '127.0.0.1',
      meta: { reason: 'Paid by bank transfer' },
    });
    const [line] = await database.db.select().from(auditLogs);
    await database.close();
    expect(line).toMatchObject({
      actorUserId: admin?.id,
      action: 'enrolment.created_by_hand',
      meta: { reason: 'Paid by bank transfer' },
    });
  });
});
