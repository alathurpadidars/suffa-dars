import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { AdminNav } from './admin-nav';
import { PageHeader } from './page-header';

const state = vi.hoisted(() => ({
  pathname: '/admin',
  permissions: null as readonly string[] | null,
  openDoubts: 0,
}));

vi.mock('@/i18n/navigation', () => ({
  usePathname: () => state.pathname,
  Link: ({ children, ...props }: { href: string; children: ReactNode }) =>
    createElement('a', props, children),
}));
vi.mock('@/lib/admin/staff-queries', () => ({
  useStaffPermissions: () => state.permissions,
}));
vi.mock('@/lib/admin/queries', () => ({
  useOverview: () => ({ data: { doubts: { open: state.openDoubts } } }),
}));

/** Each piece of text in the HTML, in order (the shared helper's `text` runs them together). */
const pieces = (html: string) =>
  [...html.matchAll(/>([^<>]+)</g)].map((match) => match[1]?.trim()).filter(Boolean);

beforeEach(() => {
  state.pathname = '/admin';
  state.permissions = null;
  state.openDoubts = 0;
});

describe('AdminNav', () => {
  it('shows the links in the prototype groups, in English and Malayalam', () => {
    expect(pieces(renderWithIntl(createElement(AdminNav)).html)).toEqual([
      'Overview',
      'Overview',
      'People',
      'Students',
      'Academics',
      'Classes',
      'Doubts',
      'Money',
      'Payments',
    ]);
    // Malayalam files exist for every key (English until translated: NEEDS_TRANSLATION.md).
    expect(renderWithIntl(createElement(AdminNav), 'ml').text).toContain('Students');
  });

  it('hides the sections a staff member has no permission for', () => {
    state.permissions = ['payment.view'];
    const { text, html } = renderWithIntl(createElement(AdminNav));
    expect(text).not.toContain('Students');
    expect(text).not.toContain('People');
    expect(html).toContain('href="/admin/payments"');
  });

  it('marks only the current page, also on a page under a section', () => {
    state.pathname = '/admin/students/s1';
    const { html } = renderWithIntl(createElement(AdminNav));
    const current = html.match(/<a [^>]*aria-current="page"[^>]*>/g);
    expect(current).toHaveLength(1);
    expect(current?.[0]).toContain('href="/admin/students"');
  });

  it('counts open doubts on the Doubts link', () => {
    state.openDoubts = 4;
    const list = pieces(renderWithIntl(createElement(AdminNav)).html);
    expect(list.slice(list.indexOf('Doubts'), list.indexOf('Doubts') + 2)).toEqual(['Doubts', '4']);
  });
});

describe('PageHeader', () => {
  it('shows the title as the page heading, with the description and actions', () => {
    const { html } = renderWithIntl(
      createElement(PageHeader, {
        title: 'Students',
        description: 'Everyone who has applied.',
        action: createElement('a', { href: '/admin/students/new' }, 'Add student'),
      }),
    );
    expect(html).toContain('<h1');
    expect(pieces(html)).toEqual(['Students', 'Everyone who has applied.', 'Add student']);
  });
});
