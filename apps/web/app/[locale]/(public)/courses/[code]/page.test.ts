import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isValidElement, type ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, TIMEOUT_ERROR } from '@/lib/api/api-error';
import {
  MEN_COURSE_FIXTURE,
  QASAS_COURSE_FIXTURE,
  TAHSEEN_COURSE_FIXTURE,
  WOMEN_COURSE_FIXTURE,
} from '@/lib/test-utils/catalogue-fixtures';

// Which page each course address gets. The catalogue client is replaced by a test double;
// the real API is not called here.
const loadCourse = vi.fn();
vi.mock('@/lib/api/site.server', () => ({
  loadCourse: (...args: unknown[]) => loadCourse(...args),
}));
vi.mock('@/i18n/locale', () => ({
  localeFrom: async (params: Promise<{ locale: string }>) => (await params).locale,
  prepareLocale: async (params: Promise<{ locale: string }>) => (await params).locale,
}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));
vi.mock('next-intl/server', () => ({ getTranslations: async () => () => 'Courses' }));
vi.mock('@/components/free-course/free-course-page', () => ({ FreeCoursePage: () => null }));
vi.mock('@/components/programme/programme-page', () => ({
  ProgrammePage: () => null,
  ProgrammeError: () => null,
}));

const { default: CoursePage, generateMetadata } = await import('./page');
const { FreeCoursePage } = await import('@/components/free-course/free-course-page');
const { ProgrammeError, ProgrammePage } = await import('@/components/programme/programme-page');

const params = (locale: string, code: string) => ({ params: Promise.resolve({ locale, code }) });
const page = async (locale: string, code: string) => {
  const element = await CoursePage(params(locale, code));
  if (!isValidElement(element)) throw new Error('expected an element');
  return element as ReactElement<Record<string, unknown>>;
};

describe('the course route', () => {
  beforeEach(() => loadCourse.mockReset());

  it('gives the Men’s and Women’s courses the course page, from the API in the page language', async () => {
    loadCourse.mockResolvedValueOnce({ status: 'ok', data: MEN_COURSE_FIXTURE });
    const men = await page('en', 'men');
    expect(men.type).toBe(ProgrammePage);
    expect(men.props.course).toBe(MEN_COURSE_FIXTURE);
    expect(loadCourse).toHaveBeenLastCalledWith('men', 'en');

    loadCourse.mockResolvedValueOnce({ status: 'ok', data: WOMEN_COURSE_FIXTURE });
    const women = await page('ml', 'women');
    expect(women.type).toBe(ProgrammePage);
    expect(loadCourse).toHaveBeenLastCalledWith('women', 'ml');
  });

  it('gives a free course the free course page, because the API says it is free', async () => {
    loadCourse.mockResolvedValueOnce({ status: 'ok', data: TAHSEEN_COURSE_FIXTURE });
    const tahseen = await page('en', 'tahseen');
    expect(tahseen.type).toBe(FreeCoursePage);
    expect(tahseen.props.course).toBe(TAHSEEN_COURSE_FIXTURE);
    expect(loadCourse).toHaveBeenLastCalledWith('tahseen', 'en');

    loadCourse.mockResolvedValueOnce({ status: 'ok', data: QASAS_COURSE_FIXTURE });
    expect((await page('ml', 'qasas')).type).toBe(FreeCoursePage);
    expect(loadCourse).toHaveBeenLastCalledWith('qasas', 'ml');
  });

  it('decides by isFree from the API, not by the course code', async () => {
    loadCourse.mockResolvedValueOnce({
      status: 'ok',
      data: { ...TAHSEEN_COURSE_FIXTURE, isFree: false },
    });
    expect((await page('en', 'tahseen')).type).toBe(ProgrammePage);
    loadCourse.mockResolvedValueOnce({
      status: 'ok',
      data: { ...MEN_COURSE_FIXTURE, isFree: true },
    });
    expect((await page('en', 'men')).type).toBe(FreeCoursePage);
  });

  it('shows the 404 page when the API does not know the course', async () => {
    loadCourse.mockResolvedValueOnce({ status: 'not-found' });
    await expect(page('en', 'women')).rejects.toThrow('NOT_FOUND');
    loadCourse.mockResolvedValueOnce({ status: 'not-found' });
    await expect(page('en', 'no-such-course')).rejects.toThrow('NOT_FOUND');
  });

  it('shows the error state, not made-up data, when the API fails', async () => {
    loadCourse.mockResolvedValueOnce({ status: 'error', error: new Error('down') });
    const failed = await page('en', 'men');
    expect(failed.type).toBe(ProgrammeError);
    expect(failed.props.code).toBe('men');
    loadCourse.mockResolvedValueOnce({ status: 'error', error: new Error('down') });
    expect((await page('en', 'qasas')).type).toBe(ProgrammeError);
  });

  it('treats a timeout as a failure, never as a missing course', async () => {
    const timeout = new ApiError({ title: 'Request timed out', status: 0, code: TIMEOUT_ERROR });
    loadCourse.mockResolvedValueOnce({ status: 'error', error: timeout });
    expect((await page('ml', 'women')).type).toBe(ProgrammeError);
  });

  it('has no loading.tsx on its way from app/, so a missing course gets HTTP 404', () => {
    // A loading.tsx here or in any folder above would stream the page, and a streamed
    // response keeps status 200 (page.tsx). The not-found page then could not send 404.
    const app = fileURLToPath(new URL('../../../../', import.meta.url));
    const folders = ['', '[locale]/', '[locale]/(public)/', '[locale]/(public)/courses/'];
    folders.push('[locale]/(public)/courses/[code]/');
    for (const folder of folders) {
      expect(existsSync(`${app}${folder}loading.tsx`), `${folder}loading.tsx`).toBe(false);
    }
    expect(existsSync(`${app}[locale]/(public)/courses/[code]/not-found.tsx`)).toBe(true);
  });

  it('titles the page with the course name from the API', async () => {
    loadCourse.mockResolvedValueOnce({ status: 'ok', data: WOMEN_COURSE_FIXTURE });
    expect(await generateMetadata(params('en', 'women'))).toEqual({
      title: 'Women’s course',
      description: undefined,
    });
    loadCourse.mockResolvedValueOnce({ status: 'ok', data: TAHSEEN_COURSE_FIXTURE });
    expect((await generateMetadata(params('en', 'tahseen'))).title).toBe('Tahseen al-Qira’ah');
    loadCourse.mockResolvedValueOnce({ status: 'error', error: new Error('down') });
    expect((await generateMetadata(params('en', 'men'))).title).toBe('Courses');
  });
});
