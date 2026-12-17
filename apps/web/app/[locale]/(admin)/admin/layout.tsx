import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { isPreviewAvailable } from '@/lib/preview-access';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  // Where the preview is off, the 404 page must not reveal that an admin area exists.
  if (!isPreviewAvailable()) return {};
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'admin.meta' });
  return { title: t('title'), robots: { index: false, follow: false } };
}

export default async function AdminLayout(props: Params & { children: ReactNode }) {
  await prepareLocale(props.params);

  // No sign-in exists yet, so the admin area is a development-only preview.
  // See lib/preview-access.ts before changing this.
  if (!isPreviewAvailable()) notFound();

  const { common, admin, media } = await getMessages();
  return (
    <NextIntlClientProvider messages={{ common, admin, media }}>
      <AdminShell>{props.children}</AdminShell>
    </NextIntlClientProvider>
  );
}
