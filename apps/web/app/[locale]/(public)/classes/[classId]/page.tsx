import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PublicClassDetail } from '@/components/site/class-detail';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string; classId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({
    locale: await localeFrom(params),
    namespace: 'site.freeClasses',
  });
  return { title: t('title') };
}

export default async function PublicClassPage({ params }: Params) {
  await prepareLocale(params);
  const { classId } = await params;
  return <PublicClassDetail key={classId} classId={classId} />;
}
