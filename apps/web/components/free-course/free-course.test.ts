import { Course, PublicClass } from '@suffa/contracts/catalogue';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CATALOGUE_FIXTURE,
  FREE_CLASSES_FIXTURE,
  MEN_COURSE_FIXTURE,
  QASAS_COURSE_FIXTURE,
  TAHSEEN_COURSE_FIXTURE,
  WOMEN_COURSE_FIXTURE,
} from '@/lib/test-utils/catalogue-fixtures';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';

// The free course pages and the course list, rendered with the real en and ml messages
// and contract-checked test fixtures. The real API is not called here.

// next-intl's Link needs the Next.js router and the cover needs next/image: plain stand-ins.
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
  usePathname: () => '/courses/tahseen',
}));
vi.mock('@/components/brand/subject-cover', () => ({
  SubjectCover: (props: { code: string; children?: ReactNode }) =>
    createElement('span', { 'data-cover': props.code }, props.children),
}));
// The joining panel and the lessons list load data in the browser: tested on their own.
vi.mock('@/components/site/course-detail', () => ({
  ApplyPanel: (props: { course: Course }) =>
    createElement('div', { 'data-apply': props.course.code }),
}));
const freeClasses = vi.fn();
vi.mock('@/lib/site/queries', () => ({ useFreeClasses: () => freeClasses() }));
// GET /v1/classes is not served yet (lib/site/free-classes.ts): off unless a test turns it on.
const classesApi = vi.hoisted(() => ({ live: false }));
vi.mock('@/lib/site/free-classes', () => ({
  get FREE_CLASSES_LIVE() {
    return classesApi.live;
  },
}));

const { FreeCoursePage } = await import('./free-course-page');
const { FreeCourseLessons } = await import('./free-course-lessons');
const { CourseCatalogue, CourseCatalogueError } = await import(
  '@/components/site/course-catalogue'
);

const links = (html: string) => [...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]);
const lessons = (course: Course, locale: 'en' | 'ml' = 'en') =>
  renderWithIntl(createElement(FreeCourseLessons, { course }), locale);

describe('test fixtures', () => {
  it('match the catalogue contract', () => {
    for (const course of CATALOGUE_FIXTURE) expect(Course.parse(course)).toEqual(course);
    for (const item of FREE_CLASSES_FIXTURE) expect(PublicClass.parse(item)).toEqual(item);
  });
});

describe('FreeCoursePage', () => {
  beforeEach(() => freeClasses.mockReturnValue({ data: FREE_CLASSES_FIXTURE }));

  it('shows the course from the API with its cover, format and that it is free', () => {
    const { html, text } = renderWithIntl(
      createElement(FreeCoursePage, { course: TAHSEEN_COURSE_FIXTURE }),
    );
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>Tahseen al-Qira’ah<\/h1>/);
    expect(text).toContain('Home›Courses›Tahseen al-Qira’ah');
    expect(html).toContain('data-cover="TAHSEEN"');
    expect(text).toContain('Video lessons');
    expect(text).toContain('Free');
    expect(html).toContain('data-apply="tahseen"');
  });

  it('calls an audio course’s lessons parts', () => {
    freeClasses.mockReturnValue({ data: [] });
    const { html, text } = renderWithIntl(
      createElement(FreeCoursePage, { course: QASAS_COURSE_FIXTURE }),
    );
    expect(html).toMatch(/<h2[^>]*>Parts<\/h2>/);
    expect(text).toContain('Audio book');
    expect(text).toContain('Listen to the parts');
    expect(text).toContain('The first part is being prepared.');
  });

  it('offers watching only as "Soon", with no link to free classes the API does not serve', () => {
    const { html, text } = renderWithIntl(
      createElement(FreeCoursePage, { course: TAHSEEN_COURSE_FIXTURE }),
    );
    expect(text).toContain('Watch the lessons');
    expect(text).toContain('(not available yet)');
    expect(links(html)).not.toContain('/free-classes');
    expect(text).not.toContain('All free classes');
    expect(html).not.toContain('<button');
    expect(html).not.toContain('<form');
  });

  it('links to all free classes once the API serves them', () => {
    classesApi.live = true;
    const { html } = renderWithIntl(
      createElement(FreeCoursePage, { course: TAHSEEN_COURSE_FIXTURE }),
    );
    classesApi.live = false;
    expect(links(html)).toContain('/free-classes');
  });

  it('says nothing the API does not send: no lesson count, teacher, class day or length', () => {
    const { text } = renderWithIntl(
      createElement(FreeCoursePage, { course: TAHSEEN_COURSE_FIXTURE }),
    );
    expect(text).not.toMatch(/taught by|ustad|every (mon|tue|wed|thu|fri|sat|sun)|minutes|of \d+/i);
    expect(text).not.toMatch(/live/i);
  });

  it('renders in Malayalam too', () => {
    const { html } = renderWithIntl(
      createElement(FreeCoursePage, { course: TAHSEEN_COURSE_FIXTURE }),
      'ml',
    );
    expect(html).toContain('Tahseen al-Qira’ah');
  });
});

describe('FreeCourseLessons while the API does not serve free classes', () => {
  it('says the first lesson or part is being prepared, asking nothing and linking nowhere', () => {
    freeClasses.mockClear();
    const video = lessons(TAHSEEN_COURSE_FIXTURE);
    expect(video.text).toBe('The first lesson is being prepared.');
    expect(lessons(QASAS_COURSE_FIXTURE).text).toBe('The first part is being prepared.');
    expect(freeClasses).not.toHaveBeenCalled();
    expect(video.html).not.toMatch(/<a |role="status"|role="alert"|<button/);
  });
});

describe('FreeCourseLessons once the API serves free classes', () => {
  beforeEach(() => {
    classesApi.live = true;
  });
  afterEach(() => {
    classesApi.live = false;
  });

  it('lists the course’s own free classes, each opening its class page', () => {
    freeClasses.mockReturnValue({ data: FREE_CLASSES_FIXTURE });
    const { html, text } = lessons(TAHSEEN_COURSE_FIXTURE);
    expect(html).toContain('<ol');
    expect(links(html)).toEqual(FREE_CLASSES_FIXTURE.map((item) => `/classes/${item.id}`));
    expect(text).toContain('Test lesson 1');
    expect(text).toContain('01');
  });

  it('shows no other course’s classes', () => {
    freeClasses.mockReturnValue({ data: FREE_CLASSES_FIXTURE });
    const { html, text } = lessons(QASAS_COURSE_FIXTURE);
    expect(links(html)).toEqual([]);
    expect(text).toContain('The first part is being prepared.');
  });

  it('shows loading, then an error with a way to try again', () => {
    freeClasses.mockReturnValue({ data: undefined, isError: false });
    expect(lessons(TAHSEEN_COURSE_FIXTURE).text).toContain('Loading lessons…');
    freeClasses.mockReturnValue({ data: undefined, isError: true, refetch: vi.fn() });
    const failed = lessons(TAHSEEN_COURSE_FIXTURE);
    expect(failed.text).toContain('Lessons could not be loaded.');
    expect(failed.html).toContain('<button');
  });

  it('says when no lesson is published yet', () => {
    freeClasses.mockReturnValue({ data: [] });
    expect(lessons(TAHSEEN_COURSE_FIXTURE).text).toContain('The first lesson is being prepared.');
  });
});

describe('CourseCatalogue', () => {
  it('lists the free courses, then the paid courses, all from the API', () => {
    const { html, text } = renderWithIntl(
      createElement(CourseCatalogue, { courses: CATALOGUE_FIXTURE }),
    );
    expect(text.indexOf('Free for everyone')).toBeLessThan(text.indexOf('The full dars course'));
    expect(links(html)).toEqual([
      '/',
      '/courses/tahseen',
      '/courses/qasas',
      '/courses/men',
      '/courses/women',
      '/fees',
    ]);
    expect(html).toContain('data-cover="TAHSEEN"');
    expect(html).toContain('data-cover="QASAS"');
    // The course list's cards say "Open course" (the home page's say "Start free"); the
    // button wraps to the start of its row on phones, as in the prototype.
    expect(text.match(/Open course/g)).toHaveLength(2);
    expect(html).toContain('ms-auto max-[520px]:ms-0');
    expect(text).toContain('1 year');
    expect(text).toContain('2 years');
  });

  it('compares only what the data shows, with no unconfirmed promise', () => {
    const { html, text } = renderWithIntl(
      createElement(CourseCatalogue, { courses: CATALOGUE_FIXTURE }),
    );
    expect(html).toContain('<table');
    expect(html).toContain('<th scope="row"');
    expect(text).toContain('Tahseen and Qasas');
    expect(text).toContain('Fiqh and Tasawwuf');
    expect(text).toContain('Recorded classes');
    expect(text).toContain('Men or Women');
    expect(text).not.toMatch(/ustad|live|weekly|every week|included|one fee/i);
  });

  it('puts a course in a list by isFree, not by its code', () => {
    const { html } = renderWithIntl(
      createElement(CourseCatalogue, {
        courses: [{ ...MEN_COURSE_FIXTURE, isFree: true }, WOMEN_COURSE_FIXTURE],
      }),
    );
    const free = html.slice(html.indexOf('id="free-courses"'), html.indexOf('id="paid-courses"'));
    expect(free).toContain('/courses/men');
    expect(free).not.toContain('/courses/women');
  });

  it('shows only the sections that have courses', () => {
    const paidOnly = renderWithIntl(
      createElement(CourseCatalogue, { courses: [MEN_COURSE_FIXTURE] }),
    );
    expect(paidOnly.text).not.toContain('Free for everyone');
    expect(paidOnly.html).not.toContain('<table');
    const freeOnly = renderWithIntl(
      createElement(CourseCatalogue, { courses: [TAHSEEN_COURSE_FIXTURE] }),
    );
    expect(freeOnly.text).not.toContain('The full dars course');
  });

  it('says so when no course is published', () => {
    const { text } = renderWithIntl(createElement(CourseCatalogue, { courses: [] }));
    expect(text).toContain('No courses are open yet.');
    expect(text).not.toContain('Free for everyone');
  });

  it('shows an error with a way to try again when the API fails', () => {
    const { html, text } = renderWithIntl(createElement(CourseCatalogueError));
    expect(html).toContain('role="alert"');
    expect(text).toContain('Courses could not be loaded.');
    expect(links(html)).toContain('/courses');
  });

  it('renders in Malayalam too', () => {
    const { html } = renderWithIntl(
      createElement(CourseCatalogue, { courses: CATALOGUE_FIXTURE }),
      'ml',
    );
    expect(html).toContain('/courses/qasas');
  });
});
