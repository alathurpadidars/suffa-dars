import { describe, expect, it } from 'vitest';
import { cheapestPlan, formatMoney, planSavingMinor, samePlans, sortPlans } from './plans';

// TEST FIXTURE ONLY: amounts in paise shaped like decision log D-04, to check the
// arithmetic. The website never reads fees from here; they come from GET /v1/courses.
const quarter = { months: 3, priceMinor: 50000, listPriceMinor: 50000 };
const half = { months: 6, priceMinor: 89900, listPriceMinor: 100000 };
const year = { months: 12, priceMinor: 169900, listPriceMinor: 200000 };

describe('formatMoney', () => {
  it('turns paise into rupees in English and Malayalam', () => {
    for (const locale of ['en', 'ml']) {
      expect(formatMoney(50000, 'INR', locale)).toBe('₹500');
      expect(formatMoney(89900, 'INR', locale)).toBe('₹899');
      expect(formatMoney(169900, 'INR', locale)).toBe('₹1,699');
    }
  });

  it('shows paise only when there are some', () => {
    expect(formatMoney(89950, 'INR', 'en')).toBe('₹899.50');
    expect(formatMoney(89901, 'INR', 'en')).toBe('₹899.01');
    expect(formatMoney(0, 'INR', 'en')).toBe('₹0');
  });

  it('refuses amounts that are not whole, non-negative paise', () => {
    for (const bad of [899.5, -1, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53]) {
      expect(() => formatMoney(bad, 'INR', 'en')).toThrow(RangeError);
    }
  });
});

describe('planSavingMinor', () => {
  it('is the list price less the price, in paise', () => {
    expect(planSavingMinor(half)).toBe(10100);
    expect(planSavingMinor(year)).toBe(30100);
  });

  it('is 0 when the plan saves nothing', () => {
    expect(planSavingMinor(quarter)).toBe(0);
  });

  it('is never negative, even if the list price is lower than the price', () => {
    expect(planSavingMinor({ priceMinor: 50000, listPriceMinor: 40000 })).toBe(0);
  });

  it('refuses amounts that are not whole paise', () => {
    expect(() => planSavingMinor({ priceMinor: 899.5, listPriceMinor: 1000 })).toThrow(RangeError);
    expect(() => planSavingMinor({ priceMinor: 100, listPriceMinor: -1 })).toThrow(RangeError);
  });
});

describe('sortPlans', () => {
  it('puts the shortest plan first and leaves the input alone', () => {
    const plans = [year, quarter, half];
    expect(sortPlans(plans)).toEqual([quarter, half, year]);
    expect(plans).toEqual([year, quarter, half]);
  });

  it('keeps the API order for plans of the same length', () => {
    const a = { ...half, priceMinor: 1 };
    const b = { ...half, priceMinor: 2 };
    expect(sortPlans([b, a])).toEqual([b, a]);
  });
});

describe('cheapestPlan', () => {
  it('finds the plan with the lowest price', () => {
    expect(cheapestPlan([year, half, quarter])).toBe(quarter);
  });

  it('is null when there are no plans', () => {
    expect(cheapestPlan([])).toBeNull();
  });
});

describe('samePlans', () => {
  const inr = <T extends object>(plan: T) => ({ ...plan, currency: 'INR' as const });
  const [q, h, y] = [inr(quarter), inr(half), inr(year)];

  it('is true when the courses sell the same plans, in any order and with any ids', () => {
    const other = [{ ...y, id: 'b' }, { ...q, id: 'a' }, h];
    expect(samePlans([{ plans: [q, h, y] }, { plans: other }])).toBe(true);
    expect(samePlans([{ plans: [] }, { plans: [] }])).toBe(true);
  });

  it('is false when a price, list price, length or plan differs', () => {
    const base = { plans: [q, h] };
    expect(samePlans([base, { plans: [q, { ...h, priceMinor: 1 }] }])).toBe(false);
    expect(samePlans([base, { plans: [q, { ...h, listPriceMinor: 1 }] }])).toBe(false);
    expect(samePlans([base, { plans: [q, { ...h, months: 7 }] }])).toBe(false);
    expect(samePlans([base, { plans: [q] }])).toBe(false);
  });

  it('is false when there is no course', () => {
    expect(samePlans([])).toBe(false);
  });
});
