import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FeesError, FeesPage } from '@/components/fees/fees-page';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { loadCourses } from '@/lib/api/site.server';
import { FEES_COURSE_PARAM } from '@/lib/site/navigation';

type Params = { params: Promise<{ locale: string }> };
type Search = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// The catalogue answer is kept for at most a minute (as CATALOGUE_REVALIDATE_SECONDS in
// lib/api/site.server.ts; Next.js needs the number itself here), so new prices show within
// a minute. Reading the address ("?course=women", which course opens first) makes Next.js
// render the page for each visit instead of once; the API answer is still the cached one.
// There is no loading.tsx on purpose: with one, the page would stream, and its HTML would
// hold "Loading…" with the plans hidden until a script swaps them in. Without it, the
// HTML holds the plans and the open course, readable without JavaScript.
export const revalidate = 60;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'site.fees' });
  return { title: t('title'), description: t('lead') };
}

// The fee plans from GET /v1/courses, rendered on the server (lib/api/site.server.ts).
export default async function FeesRoute({ params, searchParams }: Params & Search) {
  const locale = await prepareLocale(params);
  const course = (await searchParams)[FEES_COURSE_PARAM];
  const result = await loadCourses(locale);
  if (result.status !== 'ok') return <FeesError />;
  // Only one plain code counts; FeeCourseTabs opens the first course for anything else.
  return (
    <FeesPage courses={result.data} selected={typeof course === 'string' ? course : undefined} />
  );
}
