import type { AdminClass, ClassStatus } from '@suffa/contracts/media';

// Display helpers shared by Overview and Classes, so both screens read the same data
// the same way. These only sort and filter what the API returned; rules live in the API.

export type StatusFilter = 'all' | ClassStatus;

export function parseStatusFilter(value: string | null | undefined): StatusFilter {
  return value === 'draft' || value === 'published' ? value : 'all';
}

/** Newest edit first. */
export function byRecentEdit(items: readonly AdminClass[]): AdminClass[] {
  return [...items].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

/** The short list on Overview. */
export function recentlyEdited(items: readonly AdminClass[], limit = 5): AdminClass[] {
  return byRecentEdit(items).slice(0, limit);
}

export function countByStatus(items: readonly AdminClass[]): Record<StatusFilter, number> {
  const draft = items.filter((item) => item.status === 'draft').length;
  return { all: items.length, draft, published: items.length - draft };
}

/** Title search (ignores case and extra spaces) plus the status filter. */
export function filterClasses(
  items: readonly AdminClass[],
  filter: { query: string; status: StatusFilter },
): AdminClass[] {
  const needle = normalise(filter.query);
  return byRecentEdit(items).filter(
    (item) =>
      (filter.status === 'all' || item.status === filter.status) &&
      (needle === '' || normalise(item.title).includes(needle)),
  );
}

/** Puts a saved class into a cached list, so screens update before the next fetch. */
export function upsertClass(items: readonly AdminClass[], saved: AdminClass): AdminClass[] {
  return byRecentEdit([saved, ...items.filter((item) => item.id !== saved.id)]);
}

function normalise(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
}
