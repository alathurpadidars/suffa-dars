import { Course } from '@suffa/contracts/catalogue';
import type { Locale } from '@suffa/i18n';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CATALOGUE_FIXTURE,
  MEN_COURSE_FIXTURE,
  QASAS_COURSE_FIXTURE,
  TAHSEEN_COURSE_FIXTURE,
  WOMEN_COURSE_FIXTURE,
} from '@/lib/test-utils/catalogue-fixtures';
import { renderServer } from '@/lib/test-utils/render-server';

// The home page (app/[locale]/(public)/page.tsx) with every section, rendered as Next.js
// renders it, with the real en and ml messages. The catalogue client is a test double
// fed with contract-checked fixtures (lib/test-utils/catalogue-fixtures.ts): the real
// API is not called here. Scrolling, the reveal, the layout and the built HTML (courses
// written into the page, not filled in by a script) are checked in a browser.

vi.mock(
  'next-intl/server',
  async () => (await import('@/lib/test-utils/render-server')).intlServerMock,
);
// The page asks through loadPrebuiltCourses (lib/api/site.server.ts, tested there).
const loadCourses = vi.fn();
vi.mock('@/lib/api/site.server', () => ({
  loadPrebuiltCourses: (...args: unknown[]) => loadCourses(...args),
}));
vi.mock('@/i18n/locale', () => ({
  localeFrom: async (params: Promise<{ locale: string }>) => (await params).locale,
  prepareLocale: async (params: Promise<{ locale: string }>) => (await params).locale,
}));
// Next.js pieces that need its server or build: a plain link and a plain picture.
vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));
vi.mock('next/image', () => ({
  default: (props: { alt: string; className?: string }) =>
    createElement('img', { alt: props.alt, className: props.className }),
}));
vi.mock('@/components/brand/subject-cover', () => ({
  SubjectCover: (props: { code: string; children?: ReactNode }) =>
    createElement('span', { 'data-cover': props.code }, props.children),
}));
vi.mock('@/lib/learn/queries', () => ({ useMe: () => ({ data: undefined }) }));

const { default: HomePage, revalidate } = await import('@/app/[locale]/(public)/page');

const params = (locale: Locale) => ({ params: Promise.resolve({ locale }) });
const ok = (data: Course[]) => ({ status: 'ok', data });
async function page(answer: unknown, locale: Locale = 'en') {
  loadCourses.mockResolvedValueOnce(answer);
  return renderServer(await HomePage(params(locale)), locale);
}
/** The text with every space removed, to compare words across tags. */
const flat = (text: string) => text.replace(/\s+/g, '');
const sectionIds = (html: string) =>
  [...html.matchAll(/<section id="([^"]+)"/g)].map((match) => match[1]);
/** The HTML of one section of the page. */
const section = (html: string, id: string) => {
  const start = html.indexOf(`<section id="${id}"`);
  return html.slice(start, html.indexOf('</section>', start));
};
/** The classes of the full course's list of subjects. */
const subjectList = (html: string) =>
  html.match(/<ul aria-label="Subjects in the courses" class="([^"]*)"/)?.[1] ?? '';
const subject = (n: number) => ({
  id: `0193b5a0-0000-7000-8000-0000000001${String(n).padStart(2, '0')}`,
  code: `S${n}`,
  title: `Subject ${n}`,
});
/** The Men's course with this many subjects. */
const withSubjects = (count: number): Course => ({
  ...MEN_COURSE_FIXTURE,
  subjects: Array.from({ length: count }, (_, index) => subject(index + 1)),
});

/** What the static sections say, which must show whatever the API answers. */
const STATIC_TEXT = [
  'Study the classical dars kitabs, wherever you live',
  'Learn on the SUFFA app',
  'Join in four steps',
  'Chat with the ustad for each subject',
  'About SUFFA',
  'Are there free courses?',
];

describe('the home page', () => {
  beforeEach(() => loadCourses.mockReset());

  it('uses contract-valid fixtures', () => {
    for (const course of CATALOGUE_FIXTURE) expect(Course.parse(course)).toEqual(course);
  });

  it('asks the catalogue API once, in the page language, and is rebuilt once a minute', async () => {
    await page(ok(CATALOGUE_FIXTURE), 'ml');
    expect(loadCourses).toHaveBeenCalledTimes(1);
    expect(loadCourses).toHaveBeenCalledWith('ml');
    expect(revalidate).toBe(60);
  });

  it('follows the finalized prototype order: the app band right after the hero', async () => {
    const { html } = await page(ok(CATALOGUE_FIXTURE));
    expect(sectionIds(html)).toEqual([
      'app',
      'free',
      'course',
      'how',
      'doubts',
      'fees',
      'schedule',
      'about',
      'faq',
    ]);
    expect(html.indexOf('id="hero-title"')).toBeLessThan(html.indexOf('id="app"'));
  });

  it('shows the courses, subjects and prices the API sends', async () => {
    const { html, text } = await page(ok(CATALOGUE_FIXTURE));
    // The free courses, opening their pages.
    expect(html).toContain('href="/courses/tahseen"');
    expect(html).toContain('href="/courses/qasas"');
    // The paid courses, with their length, privacy and lowest price.
    expect(html).toContain('href="/courses/men"');
    expect(flat(text)).toContain(flat('Men’s course 1 year From ₹500 for 3 months'));
    expect(flat(text)).toContain(
      flat(
        'Women’s course 2 years · private to women students and permitted staff From ₹500 for 3 months',
      ),
    );
    // Each subject once, with its cover.
    expect(html.match(/data-cover="FIQH"/g)).toHaveLength(1);
    expect(html.match(/data-cover="TASAWWUF"/g)).toHaveLength(1);
    // The plans once, as both courses sell the same ones (D-04), shortest first.
    expect(text).toContain('Men’s course and Women’s course: the same plans for each.');
    expect(html).not.toContain('role="tablist"');
    expect(flat(text)).toContain(flat('3-month plan ₹500 for 3 months'));
    expect(flat(text)).toContain(flat('12-month plan ₹1,699 for 12 months Regular price ₹2,000'));
    expect(text.indexOf('3-month plan')).toBeLessThan(text.indexOf('12-month plan'));
  });

  it('works out the hero numbers from the API, never typed in', async () => {
    const { text } = await page(ok(CATALOGUE_FIXTURE));
    expect(text).toContain('2 subjects in each course');
    expect(text).toContain('2 free courses');
    expect(text).toContain('days until classes begin');
    const one = await page(ok([MEN_COURSE_FIXTURE, TAHSEEN_COURSE_FIXTURE]));
    expect(one.text).toContain('1 free course');
  });

  it('claims nothing the decision log does not decide', async () => {
    const { text } = await page(ok(CATALOGUE_FIXTURE));
    for (const claim of [
      /live (class|session)/i, // D-05: recorded classes only
      /four subjects|all 4|4 subjects|120 classes|four ustads/i, // D-02: two subjects
      /upi|card|net banking|receipt/i, // payment methods and receipts are not built
      /most chosen|renew|\btax\b|in a year|\bevery \d|pay as you go/i, // D-03, D-04
      /9:30|8:00 PM|time zone/i, // no timetable is published
      /for life|first three minutes|whatsapp/i, // D-08: WhatsApp code comes later
      /Admissions open/, // D-07: not open yet (the questions say "once admissions open")
      /get it on|download on/i, // the apps are not released
    ]) {
      expect(text).not.toMatch(claim);
    }
    expect(text).not.toContain('1,234'); // the deprecated feeMinor of the fixture
  });

  it('offers nothing that is not built: choosing a plan, doubts and the timetable say Soon', async () => {
    const { html, text } = await page(ok(CATALOGUE_FIXTURE));
    expect(flat(text)).toContain(flat('Choose this plan (not available yet) Soon'));
    expect(flat(text)).toContain(flat('Ask a doubt (not available yet) Soon'));
    expect(flat(text)).toContain(flat('Full timetable (not available yet) Soon'));
    expect(flat(text)).toContain(flat('Coming soon to Google Play'));
    expect(html).not.toMatch(/<form|<button[^>]*>(?:(?!role="tab").)*Choose/);
  });

  it('switches between the courses when their plans differ', async () => {
    const women = {
      ...WOMEN_COURSE_FIXTURE,
      plans: WOMEN_COURSE_FIXTURE.plans.map((plan) => ({
        ...plan,
        priceMinor: plan.priceMinor + 100,
      })),
    };
    const { html, text } = await page(ok([MEN_COURSE_FIXTURE, women]));
    expect(html).toContain('role="tablist" aria-label="Choose a course"');
    expect(text).not.toContain('the same plans for each');
    expect(text).toContain('Women’s course: 2 years.');
  });

  it('keeps the static sections when the API fails, and says what could not load', async () => {
    const { html, text } = await page({ status: 'error', error: new Error('down') });
    for (const words of STATIC_TEXT) expect(text).toContain(words);
    expect(text).toContain('The courses could not be loaded.');
    expect(text).toContain('The course details could not be loaded.');
    expect(text).toContain('The fees could not be loaded.');
    expect(text).not.toMatch(/₹|days until classes begin|subjects in each course/);
    expect(html.match(/role="status"/g)).toHaveLength(3);
    expect(html).not.toContain('role="alert"');
  });

  it('says so when nothing is published', async () => {
    const { text } = await page(ok([]));
    for (const words of STATIC_TEXT) expect(text).toContain(words);
    expect(text).toContain('No free courses are published yet.');
    expect(text).toContain('The paid courses are not announced yet.');
    expect(text).toContain('No course fees are announced yet.');
    expect(text).not.toContain('₹');
  });

  it('leaves out what the API does not send', async () => {
    const bare: Course = {
      ...MEN_COURSE_FIXTURE,
      durationText: null,
      startsOn: null,
      subjects: [],
      plans: [],
    };
    const { html, text } = await page(ok([bare, QASAS_COURSE_FIXTURE]));
    expect(text).not.toMatch(/days until classes begin|subjects in each course|From ₹/);
    expect(html).not.toContain('aria-label="Subjects in the courses"');
    expect(text).toContain('The fees for this course are not announced yet.');
    expect(text).toContain('1 free course');
  });

  it('says "Start free" on the free course cards, which open the course page', async () => {
    const free = section((await page(ok(CATALOGUE_FIXTURE))).html, 'free');
    expect(free.match(/>Start free</g)).toHaveLength(2);
    expect(free).not.toContain('Open course');
    expect(free).toContain('href="/courses/tahseen"');
    expect(free).toContain('href="/courses/qasas"');
  });

  it('sizes the full course’s subject tiles to the number of subjects the API sends', async () => {
    // Two (the launch courses, D-02): one column beside the course list, two on phones.
    const two = subjectList((await page(ok(CATALOGUE_FIXTURE))).html);
    expect(two).toContain('grid-cols-2 min-[901px]:grid-cols-1');
    expect(two).toContain('min-[901px]:auto-rows-fr');
    const one = subjectList((await page(ok([withSubjects(1)]))).html);
    expect(one).toContain('grid-cols-1');
    expect(one).not.toContain('grid-cols-2');
    // Three: two columns, the last tile across both.
    const three = subjectList((await page(ok([withSubjects(3)]))).html);
    expect(three).toContain('grid-cols-2 [&amp;&gt;li:last-child:nth-child(odd)]:col-span-2');
    expect(three).not.toContain('min-[901px]:grid-cols-1');
    const five = await page(ok([withSubjects(5)]));
    expect(five.html.match(/data-cover="S\d"/g)).toHaveLength(5);
  });

  it('shows the paid subjects as the sample chat’s tabs, naming no ustad', async () => {
    const doubts = section((await page(ok(CATALOGUE_FIXTURE))).html, 'doubts');
    const tabs = doubts.match(/<ul aria-label="Subject chats"[^>]*>(.*?)<\/ul>/)?.[1] ?? '';
    const names = [...tabs.matchAll(/<\/span>([^<]*)<\/li>/g)].map((match) => match[1]);
    expect(names).toEqual(['Fiqh', 'Tasawwuf']); // each subject once, no free course
    expect(tabs).toMatch(/^<li class="[^"]*border-brand bg-brand-soft/);
    expect(doubts).toContain('Sample reply');
    expect(doubts).not.toMatch(/<img|ustad [A-Z]|online/);
    for (const answer of [{ status: 'error', error: new Error('down') }, ok([])]) {
      expect((await page(answer)).html).not.toContain('Subject chats');
    }
    expect((await page(ok([TAHSEEN_COURSE_FIXTURE]))).html).not.toContain('Subject chats');
  });

  it('says in one line that the timetable is not published, under the Timetable anchor', async () => {
    const schedule = section((await page(ok(CATALOGUE_FIXTURE))).html, 'schedule');
    expect(schedule).toMatch(
      /<p class="[^"]*border-dashed[^"]*">.*The weekly timetable is not published yet\.<\/p>/,
    );
    expect(schedule).not.toMatch(/Mon|Tue|Wed|Thu|Fri|Sat|Sun|IST|\d:\d\d/);
  });

  it('shows a plan without a discount without a saving', async () => {
    const plain = MEN_COURSE_FIXTURE.plans.map((plan) => ({
      ...plan,
      listPriceMinor: plan.priceMinor,
    }));
    const { text } = await page(ok([{ ...MEN_COURSE_FIXTURE, plans: plain }]));
    expect(text).toContain('₹899');
    expect(text).not.toMatch(/Save|Regular price/);
  });

  it('renders in Malayalam with every message present', async () => {
    const { text } = await page(ok(CATALOGUE_FIXTURE), 'ml');
    expect(text).toContain('₹1,699');
    for (const words of STATIC_TEXT.slice(0, 2)) expect(text).toContain(words);
  });
});
