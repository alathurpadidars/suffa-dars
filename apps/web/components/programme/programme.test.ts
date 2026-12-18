import { Course } from '@suffa/contracts/catalogue';
import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MEN_COURSE_FIXTURE, WOMEN_COURSE_FIXTURE } from '@/lib/test-utils/catalogue-fixtures';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { ProgrammeError, ProgrammePage } from './programme-page';

// next-intl's Link needs the Next.js router, which unit tests do not have: a plain link
// stands in for it. The cover picture uses next/image, which needs the Next.js build.
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));
vi.mock('@/components/brand/subject-cover', () => ({
  SubjectCover: (props: { code: string; children?: ReactNode }) =>
    createElement('span', { 'data-cover': props.code }, props.children),
}));

const render = (course: Course, locale: 'en' | 'ml' = 'en') =>
  renderWithIntl(createElement(ProgrammePage, { course }), locale);
const links = (html: string) => [...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]);

/** The classes of the list of subject cards. */
const subjectList = (html: string) => html.match(/<ul class="(mt-6 grid gap-4[^"]*)"/)?.[1] ?? '';
const withSubjects = (count: number): Course => ({
  ...MEN_COURSE_FIXTURE,
  subjects: Array.from({ length: count }, (_, index) => ({
    id: `0193b5a0-0000-7000-8000-0000000001${String(index).padStart(2, '0')}`,
    code: `S${index}`,
    title: `Subject ${index}`,
  })),
});

describe('the subject cards', () => {
  it('get as many columns as the course has subjects, up to four', () => {
    expect(subjectList(render(withSubjects(1)).html)).toBe(
      'mt-6 grid gap-4 max-w-[360px] grid-cols-1',
    );
    // Two (the launch courses): over the "What you get" column, not across the page.
    const two = subjectList(render(MEN_COURSE_FIXTURE).html);
    expect(two).toContain('grid-cols-2 min-[901px]:w-[calc((100%_-_2rem)*1.6/2.6)]');
    expect(subjectList(render(withSubjects(3)).html)).toContain(
      'grid-cols-3 max-[720px]:grid-cols-2',
    );
    for (const count of [4, 6]) {
      const { html } = render(withSubjects(count));
      expect(subjectList(html)).toContain('grid-cols-4 max-[1000px]:grid-cols-2');
      expect(html.match(/data-cover="S\d"/g)).toHaveLength(count);
    }
  });
});

describe('test fixtures', () => {
  it('match the catalogue contract', () => {
    expect(Course.parse(MEN_COURSE_FIXTURE)).toEqual(MEN_COURSE_FIXTURE);
    expect(Course.parse(WOMEN_COURSE_FIXTURE)).toEqual(WOMEN_COURSE_FIXTURE);
  });
});

describe("ProgrammePage: the Men's course", () => {
  const { html, text } = render(MEN_COURSE_FIXTURE);

  it('shows the course from the API in the hero, with a breadcrumb from Courses', () => {
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>Men’s course<\/h1>/);
    expect(text).toContain('Home›Courses›Men’s course');
    expect(text).toContain('1 year. Subjects: Fiqh and Tasawwuf.');
    expect(text).toContain('2 subjects');
    expect(text).toContain('Classes begin Feb 8, 2027');
  });

  it('lists every subject the API sends, as text, not links', () => {
    expect(html).toContain('<h2 id="');
    expect(html).toMatch(/<h3[^>]*>Fiqh<\/h3>/);
    expect(html).toMatch(/<h3[^>]*>Tasawwuf<\/h3>/);
    expect(html).toContain('data-cover="FIQH"');
    expect(text).toContain('In the course');
    expect(text).toContain('Video class');
  });

  it('lists the plans from the API, shortest first, with their prices', () => {
    const rows = [...html.matchAll(/<dt[^>]*>([^<]*)<\/dt><dd[^>]*>([^<]*)<\/dd>/g)].map(
      (m) => `${m[1]} ${m[2]}`,
    );
    expect(rows).toEqual(['3-month plan ₹500', '6-month plan ₹899', '12-month plan ₹1,699']);
  });

  it('never shows the deprecated feeMinor', () => {
    expect(text).not.toContain('1,234');
  });

  it('offers no action that is not built: Join and Choose a plan say Soon', () => {
    expect(html).not.toMatch(/<button|<form/);
    expect(text).toContain('Join the Men’s course (not available yet)Soon');
    expect(text).toContain('Choose a plan (not available yet)Soon');
    expect(links(html)).toEqual(['/', '/courses', '/fees?course=men']);
  });

  it('promises only what is confirmed: recorded classes (decision log D-05)', () => {
    expect(text).not.toMatch(/live/i);
    expect(text).toContain('Recorded classes');
    expect(text).not.toMatch(/weekly/i);
    expect(text).not.toMatch(/ustad/i);
    expect(text).not.toMatch(/receipt/i);
  });

  it('says nothing unconfirmed about what the fee covers', () => {
    expect(text).not.toMatch(/included|one fee|nothing extra/i);
  });

  it('has no Women’s course privacy note', () => {
    expect(text).not.toContain('A private course.');
    expect(text).not.toContain('private to women');
  });
});

describe("ProgrammePage: the Women's course", () => {
  const { html, text } = render(WOMEN_COURSE_FIXTURE);

  it('says who can see the course, in the hero and in its own note', () => {
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>Women’s course<\/h1>/);
    expect(text).toContain(
      '2 years · private to women students and permitted staff. Subjects: Fiqh and Tasawwuf.',
    );
    expect(text).toContain('A private course.');
    expect(text).toContain('visible only to women students and permitted staff');
  });

  it('uses the same layout and the same plans', () => {
    expect(text).toContain('Join the Women’s course (not available yet)Soon');
    expect(text).toContain('12-month plan');
    expect(links(html)).toEqual(['/', '/courses', '/fees?course=women']);
  });
});

describe('ProgrammePage: missing data', () => {
  it('says so when no plan is on sale, and offers no plan to choose', () => {
    const { text } = render({ ...MEN_COURSE_FIXTURE, plans: [] });
    expect(text).toContain('The fees for this course are not on sale yet.');
    expect(text).not.toContain('Choose a plan');
    expect(text).not.toContain('₹');
  });

  it('says so when no subject is listed, without counting zero subjects', () => {
    const { text } = render({ ...MEN_COURSE_FIXTURE, subjects: [] });
    expect(text).toContain('The subjects of this course are not listed yet.');
    expect(text).not.toContain('0 subjects');
    expect(text).not.toContain('Subjects:');
  });

  it('says the start date is to be announced, and keeps the women’s privacy line', () => {
    const { text } = render({
      ...WOMEN_COURSE_FIXTURE,
      startsOn: null,
      durationText: null,
      durationYears: null,
    });
    expect(text).toContain('Start date to be announced');
    expect(text).toContain(
      'Private to women students and permitted staff. Subjects: Fiqh and Tasawwuf.',
    );
  });

  it('shows the academic summary only when the API has one', () => {
    const summary = 'TEST FIXTURE: a summary from the API.';
    expect(render({ ...MEN_COURSE_FIXTURE, summary }).text).toContain(summary);
  });
});

describe('ProgrammePage in Malayalam', () => {
  it('renders with the ml messages file', () => {
    const { html } = render(MEN_COURSE_FIXTURE, 'ml');
    expect(html).toMatch(/<h1 id="[^"]+"[^>]*>Men’s course<\/h1>/);
    expect(html).toContain('<dl');
  });
});

describe('ProgrammeError', () => {
  it('says the course could not be loaded and offers to try again, with no course data', () => {
    const { html, text } = renderWithIntl(createElement(ProgrammeError, { code: 'women' }));
    expect(html).toContain('role="alert"');
    expect(text).toContain('This course could not be loaded');
    expect(html).toMatch(/<a href="\/courses\/women"[^>]*>Try again<\/a>/);
    expect(text).not.toContain('₹');
  });
});
