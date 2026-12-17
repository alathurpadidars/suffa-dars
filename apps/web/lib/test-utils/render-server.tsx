import { type Locale, messages } from '@suffa/i18n';
import { createFormatter, createTranslator, NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { renderToReadableStream } from 'react-dom/server';

// For unit tests only: renders async Server Components (the home page sections) with the
// real ml or en messages, as Next.js would, but without a Next.js server.
//
// A test file mocks next-intl/server with `intlServerMock` and sets the page language
// with `setServerLocale`:
//   vi.mock('next-intl/server', async () => (await import('@/lib/test-utils/render-server')).intlServerMock);

let serverLocale: Locale = 'en';

/** The language next-intl/server answers with, until it is set again. */
export function setServerLocale(locale: Locale) {
  serverLocale = locale;
}

/** next-intl/server, answering from the real messages. A missing key fails the test. */
export const intlServerMock = {
  getLocale: async () => serverLocale,
  getTranslations: async (options?: string | { namespace?: string; locale?: Locale }) => {
    const namespace = typeof options === 'string' ? options : options?.namespace;
    const locale = (typeof options === 'object' && options.locale) || serverLocale;
    return createTranslator({
      locale,
      messages: messages[locale],
      namespace: namespace as never,
      onError: (error) => {
        throw error;
      },
    });
  },
  getFormatter: async () => createFormatter({ locale: serverLocale, timeZone: 'UTC' }),
};

function provide(element: ReactNode, locale: Locale) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
      {element}
    </NextIntlClientProvider>
  );
}

/** Text without tags and comments, with spaces collapsed. */
function textOf(html: string) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The HTML once every <Suspense> boundary has its content: what a built page holds. */
export async function renderServer(element: ReactNode, locale: Locale = 'en') {
  setServerLocale(locale);
  const stream = await renderToReadableStream(provide(element, locale), {
    onError: (error) => {
      throw error;
    },
  });
  await stream.allReady;
  const html = await new Response(stream).text();
  return { html, text: textOf(html) };
}
