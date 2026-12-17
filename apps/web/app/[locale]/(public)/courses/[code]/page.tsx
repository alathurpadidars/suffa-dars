import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { FreeCoursePage } from '@/components/free-course/free-course-page';
import { ProgrammeError, ProgrammePage } from '@/components/programme/programme-page';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { loadCourse } from '@/lib/api/site.server';

type Params = { params: Promise<{ locale: string; code: string }> };

// One route for every course, rendered on the server from GET /v1/courses/{code}. The API
// says whether the course is free (`isFree`): a free course (Tahseen, Qasas) gets the
// prototype's `course()` page, a paid course (Men's, Women's) its `programme()` page.
// A code the API does not know gets this folder's not-found page. Its HTTP status stays
// 200: loading.tsx starts the response before the course is known, and the status cannot
// change after that (node_modules/next/dist/docs: loading.js, "Status codes"). Next.js
// adds <meta name="robots" content="noindex">, so search engines do not list the page.
// Measured for browsers, Twitterbot, Bingbot and Googlebot (issue #35).

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const locale = await localeFrom(params);
  const code = decodeURIComponent((await params).code);
  // The same request as the page's: Next.js runs it once per render.
  const result = await loadCourse(code, locale);
  if (result.status === 'ok') {
    return { title: result.data.title, description: result.data.summary ?? undefined };
  }
  const t = await getTranslations({ locale, namespace: 'site.courses' });
  return { title: t('title') };
}

export default async function CoursePage({ params }: Params) {
  const locale = await prepareLocale(params);
  const code = decodeURIComponent((await params).code);

  const result = await loadCourse(code, locale);
  if (result.status === 'not-found') notFound();
  if (result.status === 'error') return <ProgrammeError code={code} />;
  return result.data.isFree ? (
    <FreeCoursePage course={result.data} />
  ) : (
    <ProgrammePage course={result.data} />
  );
}
