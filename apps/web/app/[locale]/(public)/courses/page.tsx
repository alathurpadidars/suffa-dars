import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CourseCatalogue, CourseCatalogueError } from '@/components/site/course-catalogue';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { loadPrebuiltCourses } from '@/lib/api/site.server';

type Params = { params: Promise<{ locale: string }> };

// The page is built ahead of time, then rebuilt at most once a minute (as
// CATALOGUE_REVALIDATE_SECONDS in lib/api/site.server.ts; Next.js needs the number
// itself here). So a page built while the API was down does not keep its error message,
// and a rebuild that cannot reach the API keeps the last good page (loadPrebuiltCourses).
export const revalidate = 60;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'site.courses' });
  return { title: t('title') };
}

// Rendered on the server from GET /v1/courses (lib/api/site.server.ts).
export default async function CoursesPage({ params }: Params) {
  const locale = await prepareLocale(params);
  const result = await loadPrebuiltCourses(locale);
  if (result.status !== 'ok') return <CourseCatalogueError />;
  return <CourseCatalogue courses={result.data} />;
}
