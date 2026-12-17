import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CourseDetail } from '@/components/site/course-detail';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string; code: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'site.courses' });
  return { title: t('title') };
}

export default async function CoursePage({ params }: Params) {
  await prepareLocale(params);
  const { code } = await params;
  return <CourseDetail key={code} code={decodeURIComponent(code)} />;
}
