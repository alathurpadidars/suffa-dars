import type { Course, Plan } from '@suffa/contracts/catalogue';
import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  CATALOGUE_FIXTURE,
  MEN_COURSE_FIXTURE,
  TAHSEEN_COURSE_FIXTURE,
  WOMEN_COURSE_FIXTURE,
} from '@/lib/test-utils/catalogue-fixtures';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { FeesError, FeesPage } from './fees-page';

// The Fees page with the real en and ml messages and contract-checked test fixtures
// (lib/test-utils/catalogue-fixtures.ts). The real API is not called here. The keyboard
// behaviour of the course switch is checked in a browser.

vi.mock('@/i18n/navigation', () => ({
  Link: (props: { href: string; className?: string; children?: ReactNode }) =>
    createElement('a', props),
}));

const render = (courses: readonly Course[], locale: 'en' | 'ml' = 'en', selected?: string) =>
  renderWithIntl(createElement(FeesPage, { courses, selected }), locale);
const links = (html: string) => [...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]);
/** Whether each tab panel is hidden, in order. */
const hiddenPanels = (html: string) =>
  [...html.matchAll(/<div role="tabpanel"[^>]*>/g)].map((m) => m[0].includes(' hidden=""'));
/** The text with every space removed: the test render joins tags without spaces. */
const flat = (text: string) => text.replace(/\s+/g, '');
const plan = (id: number, months: number, priceMinor: number, listPriceMinor: number): Plan => ({
  id: `0193b5a0-0000-7000-8000-0000000002${String(id).padStart(2, '0')}`,
  months,
  priceMinor,
  listPriceMinor,
  currency: 'INR',
});

describe('FeesPage', () => {
  it('switches between the Men’s and Women’s courses, the first one open', () => {
    const { html } = render(CATALOGUE_FIXTURE);
    expect(html).toContain('role="tablist" aria-label="Choose a course"');
    expect(html).toMatch(/role="tab"[^>]*aria-selected="true"[^>]*>Men’s course<\/button>/);
    expect(html).toMatch(/role="tab"[^>]*aria-selected="false"[^>]*>Women’s course<\/button>/);
    expect(hiddenPanels(html)).toEqual([false, true]);
  });

  it('opens the course the address names, and the first one for an unknown code', () => {
    const women = render(CATALOGUE_FIXTURE, 'en', 'women');
    expect(women.html).toMatch(/role="tab"[^>]*aria-selected="true"[^>]*>Women’s course<\/button>/);
    expect(hiddenPanels(women.html)).toEqual([true, false]);
    expect(hiddenPanels(render(CATALOGUE_FIXTURE, 'en', 'nope').html)).toEqual([false, true]);
    expect(hiddenPanels(render(CATALOGUE_FIXTURE, 'ml', 'women').html)).toEqual([true, false]);
  });

  it('lists each plan from the API, shortest first, with price, list price and saving', () => {
    const { text } = render([MEN_COURSE_FIXTURE]);
    expect(flat(text)).toContain(flat('3-month plan ₹500 for 3 months'));
    expect(flat(text)).toContain(
      flat('6-month plan ₹899 for 6 months Regular price ₹1,000 Save ₹101'),
    );
    expect(flat(text)).toContain(
      flat('12-month plan ₹1,699 for 12 months Regular price ₹2,000 Save ₹301'),
    );
    expect(text.indexOf('3-month plan')).toBeLessThan(text.indexOf('6-month plan'));
    expect(text.indexOf('6-month plan')).toBeLessThan(text.indexOf('12-month plan'));
  });

  it('never shows the deprecated feeMinor, a total for the course or a featured plan', () => {
    const { text } = render(CATALOGUE_FIXTURE);
    expect(text).not.toContain('1,234');
    expect(text).not.toContain('3,398'); // two years of the yearly plan
    expect(text).not.toMatch(/most chosen|most popular|recommended|best value/i);
  });

  it('keeps the plan length apart from the course length', () => {
    const { text } = render([WOMEN_COURSE_FIXTURE]);
    expect(text).toContain('Women’s course: 2 years.');
    expect(text).toContain('Each plan pays for the months it names, not for the whole course.');
  });

  it('promises nothing that is not decided: payment methods, receipts, renewal, aid', () => {
    const { text } = render(CATALOGUE_FIXTURE);
    expect(text).not.toMatch(
      /upi|card|net banking|receipt|renew|automatic|remind|scholarship|refund|live|ustad|included|\bevery\b|in a year|\btax/i,
    );
  });

  it('offers choosing a plan only as "Soon": no button, form or checkout link', () => {
    const { html, text } = render([MEN_COURSE_FIXTURE]);
    expect(flat(text)).toContain(flat('Choose this plan (not available yet) Soon'));
    expect(html).not.toContain('<form');
    expect(links(html)).toEqual(['/']);
  });

  it('shows a plan without a discount without a saving', () => {
    const { text } = render([{ ...MEN_COURSE_FIXTURE, plans: [plan(1, 3, 50000, 50000)] }]);
    expect(flat(text)).toContain(flat('3-month plan ₹500 for 3 months Choose this plan'));
    expect(text).not.toContain('Save');
    expect(text).not.toContain('Regular price');
  });

  it('shows other plan lengths as the API sends them', () => {
    const { text } = render([
      { ...MEN_COURSE_FIXTURE, plans: [plan(2, 24, 300000, 300000), plan(3, 1, 20000, 20000)] },
    ]);
    expect(flat(text)).toContain(flat('1-month plan ₹200 for 1 month'));
    expect(flat(text)).toContain(flat('24-month plan ₹3,000 for 24 months'));
  });

  it('says so when a course has no plans yet', () => {
    const { text } = render([{ ...MEN_COURSE_FIXTURE, plans: [] }]);
    expect(text).toContain('The fees for this course are not announced yet.');
    expect(text).not.toContain('Each plan pays');
  });

  it('leaves out what the API does not send, such as the course length', () => {
    const { text } = render([{ ...MEN_COURSE_FIXTURE, durationText: null }]);
    expect(text).not.toContain('Men’s course:');
    expect(text).toContain('Each plan pays for the months it names');
  });

  it('shows one course without the switch', () => {
    const { html } = render([MEN_COURSE_FIXTURE, TAHSEEN_COURSE_FIXTURE]);
    expect(html).not.toContain('role="tablist"');
    expect(html).toContain('3-month plan');
  });

  it('says so when no paid course is published', () => {
    const { html, text } = render([TAHSEEN_COURSE_FIXTURE]);
    expect(text).toContain('No course fees are announced yet.');
    expect(html).not.toContain('role="tablist"');
    const empty = render([]);
    expect(empty.text).toContain('No course fees are announced yet.');
    expect(empty.text).not.toContain('Free courses');
  });

  it('names the free courses from the API, with a link to them', () => {
    const { html, text } = render(CATALOGUE_FIXTURE);
    expect(text).toContain(
      'Tahseen al-Qira’ah and Qasas al-Nabiyyin: free for everyone, with no plan to choose.',
    );
    expect(links(html)).toContain('/courses');
  });

  it('states the decided fee rules (D-04, D-20)', () => {
    const { text } = render(CATALOGUE_FIXTURE);
    expect(text).toContain('The fee is per course, and the same whichever subjects you choose.');
    expect(text).toContain('Paid months count from the first class day');
  });

  it('has one h1, a heading for the plans and a heading per card', () => {
    const { html } = render([MEN_COURSE_FIXTURE]);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toMatch(/<h2 id="fee-plans" class="sr-only">Fee plans<\/h2>/);
    expect(html.match(/<h3/g)?.length).toBe(3 + 2);
  });

  it('renders in Malayalam too', () => {
    const { html } = render(CATALOGUE_FIXTURE, 'ml');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('₹1,699');
  });
});

describe('FeesError', () => {
  it('shows an error with a way to try again', () => {
    const { html, text } = renderWithIntl(createElement(FeesError));
    expect(html).toContain('role="alert"');
    expect(text).toContain('Fees could not be loaded.');
    expect(links(html)).toContain('/fees');
  });
});
