import type { Account } from '@suffa/contracts/account';
import type { Db } from '@suffa/db';
import { ApiProblem } from '../../core/errors';
import { type RequestUser, requireSignedIn } from '../../core/permissions';
import { findUserById } from './repository';

/** The signed-in person's own account. Anyone signed in may read their own. */
export async function getAccount(db: Db, user: RequestUser | null): Promise<Account> {
  requireSignedIn(user);
  const row = await findUserById(db, user.id);
  if (!row || row.status === 'deleted') throw ApiProblem.unauthenticated();
  const active = row.status === 'active';
  return {
    id: row.id,
    displayName: row.displayName,
    email: row.email,
    phone: row.phoneE164,
    gender: row.gender as Account['gender'],
    track: row.track as Account['track'],
    locale: row.locale as Account['locale'],
    status: active ? 'active' : 'suspended',
    profileComplete: Boolean(row.displayName && row.gender),
    permissions: active ? [...new Set(user.grants.map((grant) => grant.permission))].sort() : [],
  };
}
