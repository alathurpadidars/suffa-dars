import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { NavItem, SoonPill } from './site-nav';

// next-intl's Link needs the Next.js router, which unit tests do not have: a plain link
// stands in for it. The locale prefix is next-intl's job and is not tested here.
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));

describe('NavItem', () => {
  it('marks the page being shown', () => {
    const { html } = renderWithIntl(
      createElement(NavItem, { name: 'home', pathname: '/', variant: 'main' }),
    );
    expect(html).toMatch(/<a href="\/" aria-current="page"[^>]*>Home<\/a>/);
  });

  it('does not mark another page', () => {
    const { html } = renderWithIntl(
      createElement(NavItem, { name: 'courses', pathname: '/about', variant: 'main' }),
    );
    expect(html).toMatch(/<a href="\/courses" class="[^"]*">Courses<\/a>/);
    expect(html).not.toContain('aria-current');
  });

  it('shows Ask a doubt as not available yet, with no link', () => {
    const { html, text } = renderWithIntl(
      createElement(NavItem, { name: 'doubts', pathname: '/', variant: 'main' }),
    );
    expect(html).not.toContain('<a');
    expect(text).toBe('Ask a doubt (not available yet)Soon');
    expect(html).toContain('<span aria-hidden="true"');
  });

  it('gives a More menu link its icon and the prototype wording', () => {
    const { html, text } = renderWithIntl(
      createElement(NavItem, { name: 'about', pathname: '/about', variant: 'more' }),
    );
    expect(html).toMatch(/<a href="\/about" aria-current="page"/);
    expect(html).toContain('<svg aria-hidden="true"');
    expect(text).toBe('About SUFFA');
  });

  it('opens a section of the home page while its page is not built', () => {
    const { html, text } = renderWithIntl(
      createElement(NavItem, { name: 'timetable', pathname: '/', variant: 'more' }),
    );
    expect(html).toMatch(/<a href="\/#schedule"/);
    expect(html).not.toContain('aria-current');
    expect(text).toBe('Timetable');
  });

  it('opens the Fees page, marked on that page', () => {
    const { html, text } = renderWithIntl(
      createElement(NavItem, { name: 'fees', pathname: '/fees', variant: 'more' }),
    );
    expect(html).toMatch(/<a href="\/fees" aria-current="page"/);
    expect(text).toBe('Fees');
  });

  it('uses the Malayalam messages file', () => {
    const { text } = renderWithIntl(
      createElement(NavItem, { name: 'help', pathname: '/', variant: 'more' }),
      'ml',
    );
    expect(text).toBe('Help and support');
  });
});

describe('SoonPill', () => {
  it('is text, not a link or a button', () => {
    const { html, text } = renderWithIntl(createElement(SoonPill, { label: 'See all fees' }));
    expect(html).not.toMatch(/<a|<button/);
    expect(text).toBe('See all fees (not available yet)Soon');
  });
});
