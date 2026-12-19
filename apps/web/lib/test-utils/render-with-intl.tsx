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
  return { html, text: textOf(html) };
}

/**
 * The characters outside tags, with spaces collapsed. A character walk, not a regular
 * expression, so no part of a tag can be left behind (CodeQL js/incomplete-multi-character-sanitization).
 */
export function textOf(html: string): string {
  let text = '';
  let inTag = false;
  for (const char of html) {
    if (char === '<') inTag = true;
    else if (char === '>') inTag = false;
    else if (!inTag) text += char;
  }
  return text.replace(/\s+/g, ' ').trim();
}
