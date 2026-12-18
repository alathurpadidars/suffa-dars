import type { Plan } from '@suffa/contracts/catalogue';

// Pure helpers for showing fee plans from the catalogue API (GET /v1/courses). No React
// and no 'use client', so Server Components, client components and tests can all use them.
// Amounts are whole paise (CLAUDE.md rule 4): every sum here is on integers, and only
// formatMoney divides by 100, to make display text.

/** Throws unless the amount is a whole, non-negative number of paise. */
function assertAmountMinor(amountMinor: number): void {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) {
    throw new RangeError(`Expected a whole, non-negative amount in paise, got ${amountMinor}`);
  }
}

/** An amount in paise as text in the page's language: 89900 -> "₹899", 89950 -> "₹899.50". */
export function formatMoney(amountMinor: number, currency: string, locale: string): string {
  assertAmountMinor(amountMinor);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    trailingZeroDisplay: 'stripIfInteger',
  }).format(amountMinor / 100);
}

/** What the plan saves against its list price, in paise; 0 when it saves nothing. */
export function planSavingMinor(plan: Pick<Plan, 'priceMinor' | 'listPriceMinor'>): number {
  assertAmountMinor(plan.priceMinor);
  assertAmountMinor(plan.listPriceMinor);
  return Math.max(0, plan.listPriceMinor - plan.priceMinor);
}

/** The plans, shortest first, as a new array; plans of the same length keep the API's order. */
export function sortPlans<T extends Pick<Plan, 'months'>>(plans: readonly T[]): T[] {
  return [...plans].sort((a, b) => a.months - b.months);
}

/** The cheapest plan, for "From ₹500"; null when the course has no plans yet. */
export function cheapestPlan<T extends Pick<Plan, 'priceMinor'>>(plans: readonly T[]): T | null {
  let cheapest: T | null = null;
  for (const plan of plans) {
    if (cheapest === null || plan.priceMinor < cheapest.priceMinor) cheapest = plan;
  }
  return cheapest;
}

/**
 * Whether every course sells the same plans: the same months, price, list price and
 * currency, whatever their order or ids. The home page then shows one set of plans for
 * all of them (decision log D-04 sets the same fees per course, but the API decides).
 * False when there is no course to compare.
 */
type PlanTerms = Pick<Plan, 'months' | 'priceMinor' | 'listPriceMinor' | 'currency'>;

export function samePlans(courses: readonly { plans: readonly PlanTerms[] }[]): boolean {
  const terms = (plans: readonly PlanTerms[]) =>
    sortPlans(plans)
      .map((plan) => `${plan.months}:${plan.priceMinor}:${plan.listPriceMinor}:${plan.currency}`)
      .join('|');
  const [first, ...rest] = courses;
  if (!first) return false;
  return rest.every((course) => terms(course.plans) === terms(first.plans));
}
