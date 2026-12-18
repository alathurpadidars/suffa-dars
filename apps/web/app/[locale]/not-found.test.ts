import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';

// The two "not found" pages: the site's (any unknown address) and a course page's (a
// course code the API does not know). Both are the prototype's hero with one white
// button. Their HTTP status 404 and "noindex" come from Next.js and are checked in a
// browser against the built site.

vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));
// The public website's frame loads every message on the server; here it is only a wrapper.
vi.mock('@/components/site/site-shell', () => ({
  PublicSite: (props: { hero?: boolean; children?: ReactNode }) =>
    createElement('div', { 'data-site': props.hero ? 'hero' : 'plain' }, props.children),
}));

const { default: NotFound } = await import('./not-found');
const { default: CourseNotFound } = await import('./(public)/courses/[code]/not-found');

describe('Page not found', () => {
  it('is the prototype hero in the website frame, with the way home', () => {
    const { html, text } = renderWithIntl(createElement(NotFound));
    expect(html).toMatch(/^<div data-site="hero">/);
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>Page not found<\/h1>/);
    expect(text).toContain('Home›Not found');
    expect(text).toContain('The link may be wrong, or the page has moved.');
    expect(html).toMatch(/<a href="\/" class="[^"]*bg-white[^"]*">Go to the home page<\/a>/);
  });

  it('renders with the ml messages file', () => {
    const { html } = renderWithIntl(createElement(NotFound), 'ml');
    expect(html).toContain('<h1 id="');
    expect(html).toMatch(/<a href="\/" class="[^"]*bg-white/);
  });
});

describe('Course not found', () => {
  it('is the same hero, from Courses, with the way back to the course list', () => {
    const { html, text } = renderWithIntl(createElement(CourseNotFound));
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>[^<]+<\/h1>/);
    expect(text).toMatch(/^Home›Courses/);
    expect(html).toMatch(/<a href="\/courses" class="[^"]*bg-white[^"]*">All courses<\/a>/);
    // One hero and nothing under it: no second box repeating the message.
    expect(html.match(/<section/g)).toHaveLength(1);
  });

  it('renders with the ml messages file', () => {
    const { html } = renderWithIntl(createElement(CourseNotFound), 'ml');
    expect(html).toMatch(/<a href="\/courses" class="[^"]*bg-white/);
  });
});
