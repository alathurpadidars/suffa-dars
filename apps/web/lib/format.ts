'use client';

import { useFormatter, useLocale, useNow } from 'next-intl';

/**
 * Money from integer paise (CLAUDE.md rule 4). The division is for display only;
 * amounts are never stored or added up as fractions.
 */
export function useMoney() {
  const format = useFormatter();
  // Whole rupees without paise ("₹500"), otherwise two digits ("₹1.50").
  return (amountMinor: number, currency = 'INR') =>
    format.number(amountMinor / 100, {
      style: 'currency',
      currency,
      minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
}

/** A calendar date, e.g. "8 Feb 2027". TODO(hijri): show the Hijri date first via packages/hijri. */
export function useDate() {
  const format = useFormatter();
  return (iso: string) =>
    format.dateTime(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: iso.length === 10 ? 'UTC' : undefined,
    });
}

/**
 * "5 minutes ago" for a server time. A time just after this screen's clock (a save
 * that has just finished) reads "now", never "in 1 second".
 */
export function useRelativeTime() {
  const format = useFormatter();
  const now = useNow({ updateInterval: 30_000 });
  return (iso: string) =>
    format.relativeTime(new Date(Math.min(Date.parse(iso), now.getTime())), now);
}

/** Country name from its ISO code, in the page's language. */
export function useCountryName() {
  const locale = useLocale();
  return (code: string) => {
    try {
      return new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code;
    } catch {
      return code;
    }
  };
}
