import type { Locale } from '../../core/locale';

// How emails show money and dates. Students live in many countries, but fees
// are in rupees and class days are set in India, so both use India's
// conventions and time zone.

const intlLocale = (locale: Locale) => (locale === 'ml' ? 'ml-IN' : 'en-IN');

/** Whole paise as rupees: 50000 → "₹500", 89950 → "₹899.50". Integer arithmetic only (AGENTS.md rule 4). */
export function formatMoney(amountMinor: number, locale: Locale): string {
  const paise = amountMinor % 100;
  const rupees = (amountMinor - paise) / 100;
  const digits = paise === 0 ? 0 : 2;
  const parts = new Intl.NumberFormat(intlLocale(locale), {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).formatToParts(rupees);
  // Whole rupees are exact; the paise go in as digits, never through a fraction.
  return parts
    .map((part) => (part.type === 'fraction' ? String(paise).padStart(2, '0') : part.value))
    .join('');
}

/** A day, as India counts it: "8 February 2027". */
export function formatDay(at: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    dateStyle: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(at);
}

/** A class day stored as a date (YYYY-MM-DD, India's calendar). */
export const formatDate = (date: string, locale: Locale) =>
  formatDay(new Date(`${date}T00:00:00+05:30`), locale);
