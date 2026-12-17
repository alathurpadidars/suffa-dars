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

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'common.meta' });
  return { title: t('title'), description: t('description') };
}

// The home page of the approved website prototype (design/prototypes/website, built
// from src/home.src.html). Light and dark follow the device setting ("theme-auto").
export default async function HomePage({ params }: Params) {
  await prepareLocale(params);

  return (
    <div className="theme-auto bg-paper-alt pb-[clamp(56px,7vw,104px)] text-ink">
      <HomeHero />
      <FreeCourses />
      <FullCourse />
      <JoinSteps />
      <DoubtsSection />
      <FeesSection />
      <TimetableSection />
      <AboutSection />
      <FaqSection />
      <AppBand />
    </div>
  );
}
