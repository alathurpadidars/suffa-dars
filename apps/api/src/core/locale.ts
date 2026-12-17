import { defaultLocale, type Locale, locales } from '@suffa/i18n';
import type { FastifyRequest } from 'fastify';

export type { Locale };

/**
 * The language a request asks for in `Accept-Language`, if we have it (ml or
 * en; packages/i18n). Malayalam when it names neither. Responses that use it
 * send `Vary: Accept-Language` so caches keep one copy per language.
 */
export function requestLocale(request: FastifyRequest): Locale {
  const header = request.headers['accept-language'];
  if (!header) return defaultLocale;
  const asked = header
    .split(',')
    .map((part, index) => {
      const [tag = '', ...params] = part.trim().split(';');
      const weight = params.map((param) => param.trim()).find((param) => param.startsWith('q='));
      return {
        language: tag.trim().toLowerCase().split('-')[0] ?? '',
        q: weight ? Number(weight.slice(2)) : 1,
        index,
      };
    })
    .filter((entry) => entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  const found = asked.find((entry) => (locales as readonly string[]).includes(entry.language));
  return found ? (found.language as Locale) : defaultLocale;
}

/** Text in the locale, or in English when it has not been written in Malayalam yet. */
export function localText(locale: Locale, text: { en: string; ml: string | null }): string;
export function localText(
  locale: Locale,
  text: { en: string | null; ml: string | null },
): string | null;
export function localText(locale: Locale, text: { en: string | null; ml: string | null }) {
  return locale === 'ml' ? (text.ml ?? text.en) : text.en;
}

/**
 * Fills the `{name}` placeholders of a message from packages/i18n:
 *   formatMessage('It works for {minutes} minutes.', { minutes: 10 })
 * Only plain placeholders; plurals are left to the website and the app.
 */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in values ? String(values[name]) : whole,
  );
}
