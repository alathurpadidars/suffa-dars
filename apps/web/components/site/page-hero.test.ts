import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { AboutValues } from './about-values';
import { PageHero } from './page-hero';

// next-intl's Link needs the Next.js router, which unit tests do not have: a plain link
// stands in for it. The locale prefix is next-intl's job and is not tested here.
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));

describe('PageHero', () => {
  it('shows the title, the line under it and a breadcrumb from Home', () => {
    const { html, text } = renderWithIntl(
      createElement(PageHero, {
        title: 'Page title',
        lead: 'A line under the title.',
        crumbs: [{ label: 'Parent', href: '/courses' }, { label: 'This page' }],
      }),
    );
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>Page title<\/h1>/);
    expect(text).toContain('A line under the title.');
    expect(html).toContain('<nav aria-label="Breadcrumb">');
    expect(text).toContain('Home›Parent›This page');
    expect(html).toContain('<span aria-current="page">This page</span>');
    expect(html).toMatch(/<a href="\/"[^>]*>Home<\/a>/);
    expect(html).toMatch(/<a href="\/courses"[^>]*>Parent<\/a>/);
  });

  it('names the section by its title, for screen readers', () => {
    const { html } = renderWithIntl(createElement(PageHero, { title: 'Page title' }));
    const id = html.match(/<h1 id="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`aria-labelledby="${id}"`);
  });

  it('leaves out the line under the title when there is none', () => {
    const { html } = renderWithIntl(createElement(PageHero, { title: 'Page title' }));
    expect(html).not.toMatch(/<p[ >]/);
  });

  it('keeps the decoration hidden from screen readers', () => {
    const { html } = renderWithIntl(createElement(PageHero, { title: 'Page title' }));
    const svgs = html.match(/<svg[^>]*>/g) ?? [];
    expect(svgs.length).toBe(2);
    for (const svg of svgs) expect(svg).toContain('aria-hidden="true"');
  });

  it('renders in Malayalam', () => {
    const { text } = renderWithIntl(createElement(PageHero, { title: 'T' }), 'ml');
    expect(text.length).toBeGreaterThan(0);
  });
});

describe('AboutValues', () => {
  it('lists the four values of the prototype', () => {
    const { html, text } = renderWithIntl(createElement(AboutValues));
    expect(html.match(/<li /g)?.length).toBe(4);
    expect(text).toContain('Recognised asatid');
    expect(text).toContain('From anywhere');
    expect(text).toContain('Private women’s course');
    expect(text).toContain('Classical kitabs');
  });
});
