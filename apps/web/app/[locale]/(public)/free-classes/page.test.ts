import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderServer } from '@/lib/test-utils/render-server';

// The free classes routes while the API does not serve GET /v1/classes
// (lib/site/free-classes.ts): /free-classes says none is published, and every
// /classes/{classId} address is "Page not found". Neither asks the API.

vi.mock(
  'next-intl/server',
  async () => (await import('@/lib/test-utils/render-server')).intlServerMock,
);
vi.mock('@/i18n/locale', () => ({
  localeFrom: async (params: Promise<{ locale: string }>) => (await params).locale,
  prepareLocale: async (params: Promise<{ locale: string }>) => (await params).locale,
}));
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));
// Neither page may load classes while they are not served.
const queries = vi.hoisted(() => ({ asked: 0 }));
vi.mock('@/lib/site/queries', () => ({
  useFreeClasses: () => {
    queries.asked += 1;
    return { data: undefined };
  },
  usePublicClass: () => {
    queries.asked += 1;
    return { data: undefined };
  },
}));
vi.mock('@/lib/learn/queries', () => ({ useMe: () => ({ data: undefined }) }));

const freeClasses = await import('./page');
const classPage = await import('../classes/[classId]/page');

const params = (locale: 'en' | 'ml') => ({ params: Promise.resolve({ locale }) });

describe('/free-classes', () => {
  it('says no free class is published yet and points to the courses', async () => {
    const { html, text } = await renderServer(await freeClasses.default(params('en')));
    expect(text).toContain('No free classes are published yet.');
    expect(html).toMatch(/<a href="\/courses"[^>]*>All courses<\/a>/);
    expect(html).not.toMatch(/role="status"|role="alert"/);
    expect(queries.asked).toBe(0);
  });

  it('asks search engines not to index the empty page', async () => {
    expect(await freeClasses.generateMetadata(params('ml'))).toEqual({
      title: 'Free classes',
      robots: { index: false },
    });
  });

  it('renders with the ml messages file', async () => {
    const { html } = await renderServer(await freeClasses.default(params('ml')), 'ml');
    expect(html).toContain('<h1');
  });
});

describe('/classes/{classId}', () => {
  it('is "Page not found" for every class', async () => {
    const page = classPage.default({
      params: Promise.resolve({ locale: 'en', classId: '0193b5a0-0000-7000-8000-000000000401' }),
    });
    await expect(page).rejects.toThrow('NOT_FOUND');
    expect(queries.asked).toBe(0);
  });
});
