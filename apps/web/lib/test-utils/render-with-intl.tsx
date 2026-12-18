import { type Locale, messages } from '@suffa/i18n';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// For unit tests only: renders a component to HTML with the real ml or en messages, so a
// test checks the words a visitor reads. No browser and no extra test library needed.

/** The rendered HTML, and its text with the tags removed and spaces collapsed. */
export function renderWithIntl(element: ReactNode, locale: Locale = 'en') {
  const html = renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
      {element}
    </NextIntlClientProvider>,
  );
  const text = html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { html, text };
}
