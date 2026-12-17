import { desc, lt, type PgColumn, type SQL } from '@suffa/db/orm';

// Cursor paging for staff lists (docs/04-architecture.md). Ids are UUID v7,
// made in time order, so "newest first" is simply the id, descending, and the
// cursor is the last id of the page before. Use all three:
//
//   const rows = await db.select().from(t)
//     .where(and(filters…, afterCursor(t.id, query.cursor)))
//     .orderBy(...newestFirst(t.id)).limit(query.limit + 1);
//   return toPage(rows, query.limit);

/** Only rows older than the cursor (the last id of the page before). */
export const afterCursor = (id: PgColumn, cursor: string | undefined): SQL | undefined =>
  cursor ? lt(id, cursor) : undefined;

export const newestFirst = (id: PgColumn) => [desc(id)];

/** Cuts the one extra row asked for, and gives the cursor of the next page (null on the last). */
export function toPage<T extends { id: string }>(
  rows: T[],
  limit: number,
): { rows: T[]; nextCursor: string | null } {
  if (rows.length <= limit) return { rows, nextCursor: null };
  const page = rows.slice(0, limit);
  return { rows: page, nextCursor: page[page.length - 1]?.id ?? null };
}

/** `%text%` for ILIKE searches, with the wildcards % and _ in the text taken literally. */
export const containing = (text: string) => `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
