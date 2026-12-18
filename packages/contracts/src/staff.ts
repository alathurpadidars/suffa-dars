import { z } from 'zod';
import { Track } from './common';

// ---------------------------------------------------------------------------
// Staff lists for the super admin (#34; screens in #39). Status: DRAFT, for
// the lead's review in #34. Words: docs/glossary.md.
//
// Every list is newest first, with cursor paging (docs/04-architecture.md):
// `?limit=` (1-100, default 25) and `?cursor=` (the `nextCursor` of the page
// before; null on the last page). Each list answers only what the signed-in
// staff member may see: women's-track rows only with `women_track.view`
// (AGENTS.md rule 6); a hidden record by id answers 404.
//
//   GET /v1/admin/audit   ListAuditQuery -> AuditPage   (audit.view)
//
// Students, enrolments and payments follow in the next pull requests of #34.
// ---------------------------------------------------------------------------

export const PAGE_LIMIT_MAX = 100;

export const PageQuery = z.object({
  limit: z.coerce.number().int().min(1).max(PAGE_LIMIT_MAX).default(25),
  /** The `nextCursor` of the page before. */
  cursor: z.uuid().optional(),
});
export type PageQuery = z.infer<typeof PageQuery>;

/** One page of a list: `nextCursor` asks for the next one; null on the last page. */
export const pageOf = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.uuid().nullable() });

/** A person in a staff list: a student, or the staff member who acted. */
export const PersonRef = z.object({
  id: z.uuid(),
  /** Null until the sign-up form is filled in. */
  fullName: z.string().nullable(),
  track: Track.nullable(),
});
export type PersonRef = z.infer<typeof PersonRef>;

// ---- Audit log ------------------------------------------------------------

/** One line of the audit log: who did what to which record. */
export const AuditEntry = z.object({
  id: z.uuid(),
  /** The staff member; null for the system itself (a job, Razorpay's webhook). */
  actor: z.object({ id: z.uuid(), fullName: z.string().nullable() }).nullable(),
  /** `<module>.<verb>`, e.g. `enrolment.created_by_hand`. */
  action: z.string(),
  entityType: z.string(),
  entityId: z.string().nullable(),
  /** Extra facts, such as the reason staff gave. */
  meta: z.record(z.string(), z.unknown()),
  createdAt: z.iso.datetime(),
});
export type AuditEntry = z.infer<typeof AuditEntry>;

export const ListAuditQuery = PageQuery.extend({
  /** Exactly this action, e.g. `enrolment.created_by_hand`. */
  action: z.string().max(64).optional(),
  /** Lines about one record: both together, e.g. `enrolment` and its id. */
  entityType: z.string().max(32).optional(),
  entityId: z.string().max(64).optional(),
  /** Lines written by one staff member. */
  actorUserId: z.uuid().optional(),
});
export type ListAuditQuery = z.infer<typeof ListAuditQuery>;

export const AuditPage = pageOf(AuditEntry);
export type AuditPage = z.infer<typeof AuditPage>;
