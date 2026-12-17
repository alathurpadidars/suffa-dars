import type { Locale } from '@suffa/i18n';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { routing } from './routing';

/** The [locale] segment, checked. Unknown locales are a 404. */
export async function localeFrom(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return locale;
}

/** Use at the top of every layout and page: checks the locale and enables static rendering. */
export async function prepareLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const locale = await localeFrom(params);
  setRequestLocale(locale);
  return locale;
}
