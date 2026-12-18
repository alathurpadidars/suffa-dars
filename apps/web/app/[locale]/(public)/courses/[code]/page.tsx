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
// A code the API does not know (404) gets this folder's not-found page with HTTP status
// 404 and <meta name="robots" content="noindex">. That needs the course before anything is
// sent: so this route has no loading.tsx and no Suspense boundary, because a streamed
// response starts with status 200 and cannot change it (node_modules/next/dist/docs/app/
// api-reference/file-conventions/loading.md, "Status codes"). An API failure or timeout
// is not a missing course: it shows ProgrammeError with status 200 (issue #35, audit B4).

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
