import type { Db } from '@suffa/db';
import { toPage } from '../../core/paging';
import { can, hasPermission, type RequestUser } from '../../core/permissions';
import { getPeople } from '../users';
import { listAuditLines } from './repository';
import type { AuditPage, ListAuditQuery } from './schemas';

/**
 * Staff with `audit.view` read the audit log, newest first. Lines about a
 * women's-track student appear only for staff with `women_track.view`.
 */
export async function listAudit(
  db: Db,
  staff: RequestUser | null,
  query: ListAuditQuery,
): Promise<AuditPage> {
  can(staff, 'audit.view');
  const seeWomen = hasPermission(staff, 'women_track.view');
  const { rows, nextCursor } = toPage(await listAuditLines(db, query, seeWomen), query.limit);
  const actors = await getPeople(
    db,
    rows.flatMap((row) => (row.actorUserId ? [row.actorUserId] : [])),
  );
  return {
    items: rows.map((row) => ({
      id: row.id,
      actor: row.actorUserId
        ? { id: row.actorUserId, fullName: actors.get(row.actorUserId)?.fullName ?? null }
        : null,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      meta: row.meta,
      createdAt: row.createdAt.toISOString(),
    })),
    nextCursor,
  };
}
