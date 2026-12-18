import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AddClassLink } from '@/components/admin/class-labels';
import { ClassesBrowser } from '@/components/admin/classes-browser';
import { PageHeader } from '@/components/admin/page-header';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params) });
  return { title: t('admin.meta.pageTitle', { page: t('media.classes.list.title') }) };
}

export default async function AdminClassesPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('media.classes');

  return (
    <>
      <PageHeader
        title={t('list.title')}
        description={t('list.description')}
        action={<AddClassLink onBand />}
      />
      {/* ClassesBrowser reads ?status= and ?q= from the address. */}
      <Suspense fallback={<p className="mt-8 text-[15px] text-muted">{t('loading')}</p>}>
        <ClassesBrowser />
      </Suspense>
    </>
  );
}
