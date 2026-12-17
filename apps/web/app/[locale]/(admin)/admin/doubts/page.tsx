import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DoubtsBrowser } from '@/components/admin/doubts-browser';
import { PageHeader } from '@/components/admin/page-header';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'admin' });
  return { title: t('meta.pageTitle', { page: t('doubts.title') }) };
}

export default async function AdminDoubtsPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('admin.doubts');
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t('title')} description={t('description')} />
      <DoubtsBrowser />
    </div>
  );
}
