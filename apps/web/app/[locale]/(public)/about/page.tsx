import { pillClasses } from '@suffa/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { h2Class, wrap } from '@/components/home/parts';
import { AboutValues } from '@/components/site/about-values';
import { PageHero } from '@/components/site/page-hero';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'site.about' });
  return { title: t('title'), description: t('lead') };
}

// "About SUFFA" of the approved website prototype (`about()` in
// design/prototypes/website/src/app.js). Fixed text, so it needs no API.
// TODO(lead): approve the About text (site.home.about.body). In the prototype staff edit
// it in admin → Site content; there is no content API for it yet.
export default async function AboutPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('site.about');
  const nav = await getTranslations('site.nav');
  const about = await getTranslations('site.home.about');

  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={t('title')} lead={t('lead')} crumbs={[{ label: nav('about') }]} />
      <section aria-labelledby="about-heading" className="py-[clamp(40px,5vw,72px)]">
        <div className={`${wrap} grid grid-cols-2 items-center gap-10 max-[900px]:grid-cols-1`}>
          <div>
            <h2 id="about-heading" className={h2Class}>
              {t('heading')}
            </h2>
            <p className="mt-4 text-lg leading-[1.7]">{about('body')}</p>
            <div className="mt-[30px] flex flex-wrap gap-3">
              <Link href="/courses" className={pillClasses({ variant: 'solid' })}>
                {t('seeCourses')}
              </Link>
              <Link href="/help" className={pillClasses({ variant: 'outline' })}>
                {t('contact')}
              </Link>
            </div>
          </div>
          <AboutValues />
        </div>
      </section>
    </div>
  );
}
