/**
 * Countries offered in phone and country pickers: Kerala's diaspora first
 * (docs/01 section 1), then the rest. Names come from the browser in the page's
 * language (useCountryName in lib/format.ts), so only codes live here.
 * TODO(lead): confirm the list with the office; any ISO country can be added.
 */
export const COUNTRIES = [
  { code: 'IN', dial: '91' },
  { code: 'AE', dial: '971' },
  { code: 'SA', dial: '966' },
  { code: 'QA', dial: '974' },
  { code: 'OM', dial: '968' },
  { code: 'KW', dial: '965' },
  { code: 'BH', dial: '973' },
  { code: 'MY', dial: '60' },
  { code: 'SG', dial: '65' },
  { code: 'GB', dial: '44' },
  { code: 'DE', dial: '49' },
  { code: 'US', dial: '1' },
  { code: 'CA', dial: '1' },
  { code: 'AU', dial: '61' },
] as const;

export type CountryCode = (typeof COUNTRIES)[number]['code'];

export function dialCodeOf(country: string): string {
  return COUNTRIES.find((item) => item.code === country)?.dial ?? '91';
}

/**
 * A phone number in E.164 (+971501234567) from a country and what the person typed.
 * Spaces, dashes and one leading trunk 0 (as in 050 123 4567) are dropped. The
 * contract schema checks the rest.
 */
export function toE164(country: string, typed: string): string {
  const digits = typed.replace(/\D/g, '').replace(/^0/, '');
  return digits ? `+${dialCodeOf(country)}${digits}` : '';
}

/** "+91 00000 00001" style, for reading a stored E.164 number. Display only. */
export function formatPhone(e164: string | null): string | null {
  if (!e164) return null;
  const match = COUNTRIES.map((item) => item.dial)
    .sort((a, b) => b.length - a.length)
    .find((dial) => e164.startsWith(`+${dial}`));
  if (!match) return e164;
  const rest = e164.slice(match.length + 1);
  const split = rest.length > 5 ? `${rest.slice(0, rest.length - 5)} ${rest.slice(-5)}` : rest;
  return `+${match} ${split}`;
}
