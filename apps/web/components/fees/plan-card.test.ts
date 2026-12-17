import type { Plan } from '@suffa/contracts/catalogue';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl as render } from '@/lib/test-utils/render-with-intl';
import { PlanCard } from './plan-card';

/** The text with every space removed: the test render joins tags without spaces. */
const flat = (text: string) => text.replace(/\s+/g, '');

// TEST FIXTURE ONLY: a plan shaped like decision log D-04. The website never reads fees
// from here; they come from GET /v1/courses.
const half: Plan = {
  id: '0193b5a0-0000-7000-8000-000000000012',
  months: 6,
  priceMinor: 89900,
  listPriceMinor: 100000,
  currency: 'INR',
};

describe('PlanCard', () => {
  it('shows the months it pays for, the price and the saving, all from the plan', () => {
    const { html, text } = render(createElement(PlanCard, { plan: half }));
    expect(text).toContain('6-month plan');
    expect(text).toContain('₹899 for 6 months');
    expect(html).toContain('<s class="text-[15px] text-muted"><span class="sr-only">Regular price');
    expect(text).toContain('₹1,000');
    expect(text).toContain('Save ₹101');
  });

  it('works out a different saving when the API sends different prices', () => {
    const { text } = render(
      createElement(PlanCard, { plan: { ...half, priceMinor: 75000, listPriceMinor: 90000 } }),
    );
    expect(text).toContain('₹750');
    expect(text).toContain('Save ₹150');
  });

  it('strikes nothing out and adds no wording when there is no saving', () => {
    const { html, text } = render(
      createElement(PlanCard, {
        plan: { ...half, months: 3, priceMinor: 50000, listPriceMinor: 50000 },
      }),
    );
    expect(flat(text)).toBe(flat('3-month plan ₹500 for 3 months'));
    expect(html).not.toContain('<s ');
  });

  it('names the months of a 12-month plan and a 1-month plan plainly', () => {
    const year = render(
      createElement(PlanCard, {
        plan: { ...half, months: 12, priceMinor: 169900, listPriceMinor: 200000 },
      }),
    );
    expect(year.text).toContain('12-month plan');
    expect(year.text).toContain('₹1,699 for 12 months');
    expect(year.text).toContain('Save ₹301');

    const month = render(createElement(PlanCard, { plan: { ...half, months: 1 } }));
    expect(month.text).toContain('1-month plan');
    expect(month.text).toContain('for 1 month');
    expect(month.text).not.toContain('1 months');
  });

  it('promises no repeat payment, renewal, yearly total, tax or featured plan', () => {
    for (const months of [1, 3, 5, 6, 12, 24]) {
      const { text } = render(createElement(PlanCard, { plan: { ...half, months } }));
      for (const claim of [/every/i, /renew/i, /in a year/i, /once/i, /pay as you go/i, /tax/i]) {
        expect(text).not.toMatch(claim);
      }
      expect(text).not.toContain('Most chosen');
    }
  });

  it('lists the features and renders the action it is given', () => {
    const { html, text } = render(
      createElement(PlanCard, {
        plan: half,
        features: ['First feature', 'Second feature'],
        action: createElement('a', { href: '/somewhere' }, 'Choose'),
      }),
    );
    expect(text).toContain('First feature');
    expect(text).toContain('Second feature');
    expect(html).toContain('<a href="/somewhere">Choose</a>');
  });

  it('renders no empty list or action area when none is given', () => {
    const { html } = render(createElement(PlanCard, { plan: half }));
    expect(html).not.toContain('<ul');
    expect(html).not.toContain('mt-auto');
  });

  it('renders in Malayalam with the same amounts', () => {
    const { text } = render(createElement(PlanCard, { plan: half }), 'ml');
    expect(text).toContain('₹899');
    expect(text).toContain('₹1,000');
    expect(text).toContain('₹101');
  });
});
