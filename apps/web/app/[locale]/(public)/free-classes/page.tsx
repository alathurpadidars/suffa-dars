import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FreeClassList } from '@/components/site/catalogue';
import { PageIntro } from '@/components/site/page-intro';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({
    locale: await localeFrom(params),
    namespace: 'site.freeClasses',
  });
  return { title: t('title') };
}

export default async function FreeClassesPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('site.freeClasses');
  return (
    <>
      <PageIntro title={t('title')} description={t('description')} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <FreeClassList />
      </div>
    </>
  );
}
