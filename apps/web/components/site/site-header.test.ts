import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';

// The header as the server first renders it, before any scroll: see-through over a page
// that opens with a blue hero, deep blue on any other page. Opening the menus, the
// keyboard and the More menu's animation are checked in a browser.

const path = vi.hoisted(() => ({ current: '/' }));
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
  usePathname: () => path.current,
  useRouter: () => ({ replace: () => undefined }),
}));
vi.mock('next/image', () => ({
  default: (props: { alt: string; className?: string }) =>
    createElement('img', { alt: props.alt, className: props.className }),
}));
vi.mock('@/lib/learn/queries', () => ({
  useMe: () => ({ data: undefined, isPending: false }),
  useSignOut: () => ({ mutate: () => undefined }),
}));

const { SiteHeader } = await import('./site-header');

const SOLID = 'bg-[#062a66]/92';
const header = (pathname: string, hero?: boolean) => {
  path.current = pathname;
  return renderWithIntl(createElement(SiteHeader, { hero })).html;
};

describe('SiteHeader', () => {
  it('is see-through over a page that opens with a hero', () => {
    expect(header('/')).not.toContain(SOLID);
    expect(header('/courses/men')).not.toContain(SOLID);
  });

  it('is deep blue on a page without a hero', () => {
    expect(header('/no-such-page')).toContain(SOLID);
  });

  it('is see-through when the page says it opens with a hero, as Page not found does', () => {
    expect(header('/no-such-page', true)).not.toContain(SOLID);
  });

  it('keeps the More menu closed and hidden until it is opened', () => {
    const html = header('/');
    expect(html).toMatch(/aria-label="More pages" aria-expanded="false"/);
    expect(html).not.toContain('animate-[suffa-pop');
  });
});
