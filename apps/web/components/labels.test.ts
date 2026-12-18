import type { Plan } from '@suffa/contracts/catalogue';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils/render-with-intl';
import { FeeText } from './labels';

// TEST FIXTURE ONLY: plans shaped like decision log D-04. Real fees come from GET /v1/courses.
const plan = (months: number, priceMinor: number): Plan => ({
  id: `0193b5a0-0000-7000-8000-0000000000${String(months).padStart(2, '0')}`,
  months,
  priceMinor,
  listPriceMinor: priceMinor,
  currency: 'INR',
});

const feeText = (course: { isFree: boolean; plans: Plan[] }) =>
  renderWithIntl(createElement(FeeText, { course })).html;

describe('FeeText', () => {
  it('says "Free" for a free course', () => {
    expect(feeText({ isFree: true, plans: [] })).toBe('<span>Free</span>');
  });

  it('says the fee is to be announced while the course has no plans', () => {
    expect(feeText({ isFree: false, plans: [] })).toBe('<span>Fee to be announced</span>');
  });

  it('shows the first plan the API sends, which is the shortest (D-04)', () => {
    expect(
      feeText({ isFree: false, plans: [plan(3, 50000), plan(6, 89900), plan(12, 169900)] }),
    ).toBe('<span>From ₹500 for 3 months</span>');
  });
});
