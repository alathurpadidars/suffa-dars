import type { Db } from '@suffa/db';
import { schema } from '@suffa/db';
import { and, eq, isNull, or } from '@suffa/db/orm';
import { afterCursor, newestFirst } from '../../core/paging';
import type { ListAuditQuery } from './schemas';

// The audit module's own table: audit_logs (packages/db/src/schema/audit.ts).
// Lines are written with recordAudit() (src/core/audit.ts); this module reads them.

const { auditLogs } = schema;

/**
 * One page of audit lines, newest first, plus one row to tell whether there is
 * a next page. Without `seeWomen`, lines about a women's-track student are left
 * out (AGENTS.md rule 6); lines about no student stay.
 */
export async function listAuditLines(db: Db, query: ListAuditQuery, seeWomen: boolean) {
  return db
    .select({
      id: auditLogs.id,
      actorUserId: auditLogs.actorUserId,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      meta: auditLogs.meta,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    .where(
      and(
        query.action ? eq(auditLogs.action, query.action) : undefined,
        query.entityType ? eq(auditLogs.entityType, query.entityType) : undefined,
        query.entityId ? eq(auditLogs.entityId, query.entityId) : undefined,
        query.actorUserId ? eq(auditLogs.actorUserId, query.actorUserId) : undefined,
        seeWomen ? undefined : or(isNull(auditLogs.track), eq(auditLogs.track, 'men')),
        afterCursor(auditLogs.id, query.cursor),
      ),
    )
    .orderBy(...newestFirst(auditLogs.id))
    .limit(query.limit + 1);
}
