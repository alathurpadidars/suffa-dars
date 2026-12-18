import { pillClasses } from '@suffa/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FreeClassList } from '@/components/site/catalogue';
import { PageIntro } from '@/components/site/page-intro';
import { EmptyState } from '@/components/states';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { FREE_CLASSES_LIVE } from '@/lib/site/free-classes';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({
    locale: await localeFrom(params),
    namespace: 'site.freeClasses',
  });
  // Nothing to list yet, so search engines are asked not to index an empty page.
  return { title: t('title'), ...(FREE_CLASSES_LIVE ? {} : { robots: { index: false } }) };
}

// Until the API serves the free classes (lib/site/free-classes.ts), the page says none
// is published and points to the courses, without asking the API.
export default async function FreeClassesPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('site.freeClasses');
  const home = await getTranslations('site.home.free');
  return (
    <>
      <PageIntro title={t('title')} description={t('description')} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {FREE_CLASSES_LIVE ? (
          <FreeClassList />
        ) : (
          <EmptyState
            title={t('empty')}
            action={
              <Link href="/courses" className={pillClasses({ variant: 'outline' })}>
                {home('all')}
              </Link>
            }
          />
        )}
      </div>
    </>
  );
}
