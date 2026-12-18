import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PublicClassDetail } from '@/components/site/class-detail';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { FREE_CLASSES_LIVE } from '@/lib/site/free-classes';

type Params = { params: Promise<{ locale: string; classId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({
    locale: await localeFrom(params),
    namespace: 'site.freeClasses',
  });
  return { title: t('title') };
}

// Until the API serves the free classes (lib/site/free-classes.ts) no class can be found,
// so every address here is "Page not found", with HTTP status 404.
export default async function PublicClassPage({ params }: Params) {
  await prepareLocale(params);
  if (!FREE_CLASSES_LIVE) notFound();
  const { classId } = await params;
  return <PublicClassDetail key={classId} classId={classId} />;
}
