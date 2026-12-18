import { and, eq, notInArray, sql } from 'drizzle-orm';
import type { Db } from '../client';
import { permissions, rolePermissions, roles, userRoles, users } from '../schema';
import { seedCatalogue } from './catalogue';
import { seedDemoAdmissions } from './demo-admissions';
import { DEMO_USERS } from './demo-users';
import { PERMISSIONS, ROLES } from './roles';

export { COURSES, STANDARD_PLANS, SUBJECTS } from './courses';
export { readLessons } from './curriculum';

import { DEMO_STUDENTS, demoStudentPhone, demoStudentUid } from './demo-admissions';

export { DEMO_USERS } from './demo-users';
export { PERMISSIONS, type PermissionCode, ROLES } from './roles';
export { DEMO_STUDENTS, demoStudentPhone, demoStudentUid };

/**
 * The Firebase id of the made-up demo person with this phone number, or null.
 * `pnpm auth:token` uses it so an emulator sign-in lands on the seeded account.
 */
export function demoFirebaseUidFor(phone: string): string | null {
  const staff = DEMO_USERS.find((person) => person.phone === phone);
  if (staff) return staff.firebaseUid;
  const student = DEMO_STUDENTS.find((s) => demoStudentPhone(s.n) === phone);
  return student ? demoStudentUid(student.n) : null;
}

export type SeedOptions = {
  /** Add the made-up demo users. Development and tests only. */
  demo: boolean;
  /**
   * Also add made-up students at every step of the admission (demo-admissions.ts).
   * `pnpm db:seed` only, so the screens have data; never in tests.
   */
  demoAdmissions?: boolean;
};

/**
 * Loads the roles and permissions, the courses (src/seed/courses.ts) and, when
 * asked, the demo users. Safe to run again: it adds what is missing, brings the
 * system roles back in line with src/seed/roles.ts, and leaves courses that are
 * already there as they are.
 */
export async function seed(db: Db, { demo, demoAdmissions = false }: SeedOptions) {
  await db.transaction(async (tx) => {
    const codes = Object.keys(PERMISSIONS);
    await tx
      .insert(permissions)
      .values(Object.entries(PERMISSIONS).map(([code, description]) => ({ code, description })))
      .onConflictDoUpdate({
        target: permissions.code,
        set: { description: sql.raw('excluded.description') },
      });

    for (const role of ROLES) {
      const [row] = await tx
        .insert(roles)
        .values({ code: role.code, name: role.name, description: role.description, isSystem: true })
        .onConflictDoUpdate({
          target: roles.code,
          set: { name: role.name, description: role.description, isSystem: true },
        })
        .returning({ id: roles.id });
      if (!row) throw new Error(`Could not save role ${role.code}`);

      // A system role has exactly the permissions listed in roles.ts.
      await tx
        .delete(rolePermissions)
        .where(
          and(
            eq(rolePermissions.roleId, row.id),
            role.permissions.length > 0
              ? notInArray(rolePermissions.permissionCode, [...role.permissions])
              : undefined,
          ),
        );
      if (role.permissions.length > 0) {
        await tx
          .insert(rolePermissions)
          .values(role.permissions.map((permissionCode) => ({ roleId: row.id, permissionCode })))
          .onConflictDoNothing();
      }
    }

    // Permissions no longer in the list are removed (their role links go with them).
    await tx.delete(permissions).where(notInArray(permissions.code, codes));

    await seedCatalogue(tx);

    if (!demo) return;

    const roleIds = new Map(
      (await tx.select({ id: roles.id, code: roles.code }).from(roles)).map((r) => [r.code, r.id]),
    );
    for (const person of DEMO_USERS) {
      const [user] = await tx
        .insert(users)
        .values({
          firebaseUid: person.firebaseUid,
          email: person.email,
          phoneE164: person.phone,
          displayName: person.displayName,
          gender: person.gender,
          // A finished sign-up form, so the demo people can enrol straight away.
          country: 'IN',
        })
        .onConflictDoUpdate({
          target: users.firebaseUid,
          set: {
            email: person.email,
            phoneE164: person.phone,
            displayName: person.displayName,
            gender: person.gender,
            country: 'IN',
          },
        })
        .returning({ id: users.id });
      if (!user) throw new Error(`Could not save demo user ${person.email}`);
      const ids = person.roles.map((code) => {
        const roleId = roleIds.get(code);
        if (!roleId) throw new Error(`Demo user ${person.email} has unknown role ${code}`);
        return roleId;
      });
      await tx
        .insert(userRoles)
        .values(ids.map((roleId) => ({ userId: user.id, roleId, scopeType: 'global' })))
        .onConflictDoNothing();
      await tx
        .delete(userRoles)
        .where(
          and(
            eq(userRoles.userId, user.id),
            eq(userRoles.scopeType, 'global'),
            notInArray(userRoles.roleId, ids),
          ),
        );
    }

    if (demoAdmissions) {
      const [admin] = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.firebaseUid, 'demo-admin'));
      await seedDemoAdmissions(tx, admin?.id ?? null);
    }
  });
}
