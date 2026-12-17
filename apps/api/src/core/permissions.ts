import type { Track } from '@suffa/contracts/common';
import type { Db, PermissionCode } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, eq, gt, isNull, or } from '@suffa/db/orm';
import { ApiProblem } from './errors';

const { users, userRoles, rolePermissions } = schema;

export type ScopeType = 'global' | 'course' | 'batch' | 'subject';

/** One permission a person holds, everywhere or for one course, batch or subject. */
export type Grant = {
  permission: PermissionCode;
  scopeType: ScopeType;
  scopeId: string | null;
};

/** The signed-in person, as every service sees it. */
export type RequestUser = {
  id: string;
  firebaseUid: string;
  /** From gender; null until the profile has a gender. */
  track: Track | null;
  status: 'active' | 'suspended' | 'deleted';
  grants: readonly Grant[];
};

/** Where an action happens. A scoped grant only counts inside its own scope. */
export type Scope = { courseId?: string; batchId?: string; subjectId?: string };

/**
 * Loads a person and every permission their roles give them, leaving out roles
 * that have expired. Returns null when there is no such person or the account
 * was deleted. Called once per request by the sign-in plugin.
 */
export async function loadRequestUser(
  db: Db,
  by: { firebaseUid: string } | { id: string },
  now: Date = new Date(),
): Promise<RequestUser | null> {
  const [user] = await db
    .select({
      id: users.id,
      firebaseUid: users.firebaseUid,
      track: users.track,
      status: users.status,
    })
    .from(users)
    .where('id' in by ? eq(users.id, by.id) : eq(users.firebaseUid, by.firebaseUid));
  if (!user || user.status === 'deleted') return null;

  const rows = await db
    .select({
      permission: rolePermissions.permissionCode,
      scopeType: userRoles.scopeType,
      scopeId: userRoles.scopeId,
    })
    .from(userRoles)
    .innerJoin(rolePermissions, eq(rolePermissions.roleId, userRoles.roleId))
    .where(
      and(
        eq(userRoles.userId, user.id),
        or(isNull(userRoles.expiresAt), gt(userRoles.expiresAt, now)),
      ),
    );

  return {
    id: user.id,
    firebaseUid: user.firebaseUid,
    track: user.track === 'men' || user.track === 'women' ? user.track : null,
    status: user.status as RequestUser['status'],
    grants: rows.map((row) => ({
      permission: row.permission as PermissionCode,
      scopeType: row.scopeType as ScopeType,
      scopeId: row.scopeId,
    })),
  };
}

function grantCovers(grant: Grant, scope: Scope): boolean {
  switch (grant.scopeType) {
    case 'global':
      return true;
    case 'course':
      return grant.scopeId === scope.courseId;
    case 'batch':
      return grant.scopeId === scope.batchId;
    case 'subject':
      return grant.scopeId === scope.subjectId;
  }
}

/**
 * Whether `user` holds `permission` for `scope`. A suspended account holds
 * nothing. Prefer can() in services; use this to shape a response (for example,
 * whether to show a button).
 */
export function hasPermission(
  user: RequestUser | null,
  permission: PermissionCode,
  scope: Scope = {},
): boolean {
  if (user?.status !== 'active') return false;
  return user.grants.some((grant) => grant.permission === permission && grantCovers(grant, scope));
}

/**
 * The permission check every service action starts with (AGENTS.md rule 7):
 *   can(user, 'doubt.answer', { subjectId });
 * Throws 401 when nobody is signed in and 403 when the permission is missing.
 */
export function can(
  user: RequestUser | null,
  permission: PermissionCode,
  scope: Scope = {},
): asserts user is RequestUser {
  if (!user) throw ApiProblem.unauthenticated();
  if (!hasPermission(user, permission, scope)) throw ApiProblem.forbidden();
}

/**
 * For the few actions any signed-in person may take on their own account, such
 * as reading it. Throws 401 when nobody is signed in. Everything else uses can().
 */
export function requireSignedIn(user: RequestUser | null): asserts user is RequestUser {
  if (!user) throw ApiProblem.unauthenticated();
}
