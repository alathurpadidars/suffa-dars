import type { AdminClass } from '@suffa/contracts/media';
import { describe, expect, it } from 'vitest';
import {
  countByStatus,
  filterClasses,
  parseStatusFilter,
  recentlyEdited,
  upsertClass,
} from './list';

function item(id: string, title: string, status: AdminClass['status'], minute: number) {
  const at = new Date(Date.UTC(2026, 11, 17, 9, minute)).toISOString();
  return {
    id,
    title,
    subject: null,
    mediaType: 'video',
    mediaRef: null,
    thumbnailRef: null,
    accessLevel: null,
    status,
    publishedAt: status === 'published' ? at : null,
    createdAt: at,
    updatedAt: at,
  } satisfies AdminClass;
}

const items = [
  item('a', 'Fiqh class 1', 'published', 1),
  item('b', 'Fiqh  class 2', 'draft', 3),
  item('c', 'Tasawwuf class 1', 'draft', 2),
];

describe('class list helpers', () => {
  it('orders by most recent edit', () => {
    expect(recentlyEdited(items).map((entry) => entry.id)).toEqual(['b', 'c', 'a']);
    expect(recentlyEdited(items, 1).map((entry) => entry.id)).toEqual(['b']);
  });

  it('searches titles ignoring case and extra spaces', () => {
    const found = filterClasses(items, { query: '  FIQH class ', status: 'all' });
    expect(found.map((entry) => entry.id)).toEqual(['b', 'a']);
  });

  it('filters by status', () => {
    expect(filterClasses(items, { query: '', status: 'draft' }).map((e) => e.id)).toEqual([
      'b',
      'c',
    ]);
    expect(countByStatus(items)).toEqual({ all: 3, draft: 2, published: 1 });
  });

  it('reads only known statuses from the address', () => {
    expect(parseStatusFilter('draft')).toBe('draft');
    expect(parseStatusFilter('archived')).toBe('all');
    expect(parseStatusFilter(null)).toBe('all');
  });

  it('puts a just-saved class first in a cached list', () => {
    const saved = { ...item('c', 'Tasawwuf class 1', 'published', 9) };
    const next = upsertClass(items, saved);
    expect(next.map((entry) => entry.id)).toEqual(['c', 'b', 'a']);
    expect(next[0]?.status).toBe('published');
  });
});
