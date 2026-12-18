import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FreeCourses, FullCourse, JoinSteps } from '@/components/home/course-sections';
import { HomeHero } from '@/components/home/hero';
import {
  AboutSection,
  AppBand,
  DoubtsSection,
  FaqSection,
  FeesSection,
  TimetableSection,
} from '@/components/home/info-sections';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { loadCourses } from '@/lib/api/site.server';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'common.meta' });
  return { title: t('title'), description: t('description') };
}

// Built ahead of time, then rebuilt at most once a minute (as CATALOGUE_REVALIDATE_SECONDS
// in lib/api/site.server.ts; Next.js needs the number itself here), so new courses and
// prices show within a minute and a page built while the API was down does not stay so.
export const revalidate = 60;

// The home page of the finalized website prototype (design/prototypes/website, built from
// src/home.src.html), in its order: the app band comes right after the hero. Light and
// dark follow the device setting ("theme-auto").
//
// Courses, subjects, plans and prices come from the catalogue API (GET /v1/courses),
// asked once here and shared by the sections that show them (components/home/
// catalogue-state.tsx). The other sections are text from packages/i18n, so they show
// even when the API is down. "home-reveal" fades sections in as they scroll into
// view, with CSS only (app/globals.css).
export default async function HomePage({ params }: Params) {
  const locale = await prepareLocale(params);
  // Never throws: a failure comes back as { status: 'error' }.
  const catalogue = await loadCourses(locale);

  return (
    <div className="home-reveal theme-auto bg-paper-alt pb-[clamp(56px,7vw,104px)] text-ink">
      <HomeHero catalogue={catalogue} />
      <AppBand />
      <FreeCourses catalogue={catalogue} />
      <FullCourse catalogue={catalogue} />
      <JoinSteps />
      <DoubtsSection catalogue={catalogue} />
      <FeesSection catalogue={catalogue} />
      <TimetableSection />
      <AboutSection />
      <FaqSection />
    </div>
  );
}
