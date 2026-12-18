/** India is 5 h 30 min ahead of UTC, all year. */
const INDIA_OFFSET_MS = 330 * 60_000;

/** The Indian financial year (April to March) of a moment, by India's calendar: "2026-27". */
export function financialYear(at: Date): string {
  const india = new Date(at.getTime() + INDIA_OFFSET_MS);
  const start = india.getUTCMonth() >= 3 ? india.getUTCFullYear() : india.getUTCFullYear() - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

/**
 * Receipt numbers run from 1 in each financial year: SUFFA-2026-27-00001.
 * TODO(lead): confirm the format with the CA (docs/07-finance.md, GST question).
 */
export const receiptNumber = (year: string, n: number) =>
  `SUFFA-${year}-${String(n).padStart(5, '0')}`;
