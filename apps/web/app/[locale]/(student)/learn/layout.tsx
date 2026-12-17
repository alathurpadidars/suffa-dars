import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { LearnShell } from '@/components/learn/learn-shell';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { isPreviewAvailable } from '@/lib/preview-access';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  if (!isPreviewAvailable()) return {};
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'learn.meta' });
  return { title: t('title'), robots: { index: false, follow: false } };
}

export default async function LearnLayout(props: Params & { children: ReactNode }) {
  await prepareLocale(props.params);
  // Sign-in exists only in the development preview. See lib/preview-access.ts.
  if (!isPreviewAvailable()) notFound();
  const { common, site, learn } = await getMessages();
  return (
    <NextIntlClientProvider messages={{ common, site, learn }}>
      <LearnShell>{props.children}</LearnShell>
    </NextIntlClientProvider>
  );
}
