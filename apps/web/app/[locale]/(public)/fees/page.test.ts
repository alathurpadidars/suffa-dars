import { isValidElement, type ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOGUE_FIXTURE } from '@/lib/test-utils/catalogue-fixtures';

// What the /fees route renders for each answer of the catalogue client. The client is a
// test double; the real API is not called here.
const loadCourses = vi.fn();
vi.mock('@/lib/api/site.server', () => ({
  loadCourses: (...args: unknown[]) => loadCourses(...args),
}));
vi.mock('@/i18n/locale', () => ({
  localeFrom: async (params: Promise<{ locale: string }>) => (await params).locale,
  prepareLocale: async (params: Promise<{ locale: string }>) => (await params).locale,
}));
vi.mock('next-intl/server', () => ({ getTranslations: async () => (key: string) => key }));
vi.mock('@/components/fees/fees-page', () => ({ FeesPage: () => null, FeesError: () => null }));

const { default: FeesRoute, generateMetadata, revalidate } = await import('./page');
const { FeesError, FeesPage } = await import('@/components/fees/fees-page');

const params = (locale: string) => ({ params: Promise.resolve({ locale }) });
const page = async (locale: string, search: Record<string, string | string[]> = {}) => {
  const element = await FeesRoute({ ...params(locale), searchParams: Promise.resolve(search) });
  if (!isValidElement(element)) throw new Error('expected an element');
  return element as ReactElement<Record<string, unknown>>;
};

describe('the fees route', () => {
  beforeEach(() => loadCourses.mockReset());

  it('shows the courses from the API in the page language', async () => {
    loadCourses.mockResolvedValueOnce({ status: 'ok', data: CATALOGUE_FIXTURE });
    const fees = await page('ml');
    expect(fees.type).toBe(FeesPage);
    expect(fees.props.courses).toBe(CATALOGUE_FIXTURE);
    expect(loadCourses).toHaveBeenLastCalledWith('ml');
  });

  it('opens the course the address names, and ignores a repeated or missing one', async () => {
    loadCourses.mockResolvedValue({ status: 'ok', data: CATALOGUE_FIXTURE });
    expect((await page('en', { course: 'women' })).props.selected).toBe('women');
    expect((await page('en', { course: ['women', 'men'] })).props.selected).toBeUndefined();
    expect((await page('en')).props.selected).toBeUndefined();
  });

  it('shows the error state, not made-up prices, when the API fails', async () => {
    loadCourses.mockResolvedValueOnce({ status: 'error', error: new Error('down') });
    expect((await page('en')).type).toBe(FeesError);
  });

  it('keeps the catalogue answer for at most a minute', async () => {
    expect(revalidate).toBe(60);
    expect(await generateMetadata(params('en'))).toEqual({ title: 'title', description: 'lead' });
  });
});
