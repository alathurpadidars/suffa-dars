import { type Db, schema } from '@suffa/db';

export type AuditEntry = {
  /** Null for the system itself (a job, a webhook). */
  actorUserId: string | null;
  /** `<module>.<verb>`, e.g. `enrolment.created_by_hand` or `student.viewed`. */
  action: string;
  entityType: string;
  entityId?: string | null;
  ip?: string | null;
  /**
   * The track of the student the line is about. Set it whenever there is one:
   * staff without women_track.view never see women's-track lines.
   */
  track?: 'men' | 'women' | null;
  /** Extra facts such as the reason. Never secrets, codes or card details. */
  meta?: Record<string, unknown>;
};

/**
 * Writes one audit log line. Use it for every staff action that changes data,
 * and for every staff read of women's-track personal data (docs/02 §2).
 * Pass the transaction when the change itself runs in one, so both commit together.
 */
export async function recordAudit(db: Db, entry: AuditEntry) {
  await db.insert(schema.auditLogs).values({
    actorUserId: entry.actorUserId,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId ?? null,
    ip: entry.ip ?? null,
    track: entry.track ?? null,
    meta: entry.meta ?? {},
  });
}
