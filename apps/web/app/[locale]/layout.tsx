import type { Metadata } from 'next';
import { Anek_Malayalam, Inter, Poppins } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { QueryProvider } from '@/components/query-provider';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { routing } from '@/i18n/routing';
import '../globals.css';

// Fonts of the V12 app design (docs/11-ui-ux.md section 3): Inter for text, Poppins for
// headings, Anek Malayalam for Malayalam. Self-hosted by next/font, so the browser makes
// no requests to Google.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});
const anekMalayalam = Anek_Malayalam({
  subsets: ['malayalam'],
  variable: '--font-anek-malayalam',
  display: 'swap',
  preload: false,
});

type Params = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'common.meta' });
  return { title: t('title'), description: t('description') };
}

export default async function LocaleLayout(props: Params & { children: ReactNode }) {
  const locale = await prepareLocale(props.params);
  // Send the browser only the shared strings. Areas such as admin add their own
  // namespaces with a nested provider, so public pages do not ship admin text.
  const { common } = await getMessages();

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${poppins.variable} ${anekMalayalam.variable}`}
    >
      <body className="min-h-dvh bg-paper-alt font-sans text-ink antialiased">
        <NextIntlClientProvider messages={{ common }}>
          <QueryProvider>{props.children}</QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
