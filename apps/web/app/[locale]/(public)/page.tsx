import { buttonClasses, cn } from '@suffa/ui';
import {
  ArrowRight,
  BookOpenText,
  CircleCheck,
  ExternalLink,
  Globe2,
  GraduationCap,
  MessageCircleQuestion,
} from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { FlowWaves } from '@/components/brand/flow-waves';
import { HeroSection, HeroTag } from '@/components/brand/hero';
import { CourseList, FreeClassList } from '@/components/site/catalogue';
import { JoinActions } from '@/components/site/join-actions';
import { MAIN_SITE_URL } from '@/components/site/site-shell';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'common.meta' });
  return { title: t('title'), description: t('description') };
}

function SectionHeading(props: { title: string; body?: string; action?: ReactNode; id: string }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2.5">
        <h2
          id={props.id}
          className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
        >
          {props.title}
        </h2>
        <span aria-hidden="true" className="title-rule-light" />
        {props.body ? <p className="max-w-2xl text-[17px] text-muted">{props.body}</p> : null}
      </div>
      {props.action}
    </div>
  );
}

function SeeAll({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-full bg-brand-tint px-4 text-sm font-semibold text-brand hover:bg-brand-soft sm:self-auto"
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
    </Link>
  );
}

// The home page introduces SUFFA Online Dars itself, then shows courses and free
// classes as the app does. TODO(lead): the vision wording awaits the committee (A1).
export default async function HomePage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('site.home');

  const about = [
    { key: 'structured', Icon: BookOpenText, tile: 'bg-brand-tint text-brand' },
    { key: 'asatid', Icon: GraduationCap, tile: 'bg-accent-soft text-accent-ink' },
    { key: 'anywhere', Icon: Globe2, tile: 'bg-teal-soft text-teal' },
    { key: 'doubts', Icon: MessageCircleQuestion, tile: 'bg-violet-soft text-violet' },
  ] as const;
  const steps = ['account', 'free', 'course', 'learn'] as const;

  return (
    <>
      <HeroSection labelledBy="hero-heading">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 pb-24 sm:px-6 sm:pt-16 sm:pb-28 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:pt-20 lg:pb-32">
          <div className="flex flex-col gap-6">
            <HeroTag>{t('eyebrow')}</HeroTag>
            <h1
              id="hero-heading"
              className="font-display text-[2rem] leading-[1.15] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
            >
              {t.rich('title', {
                em: (chunks) => <em className="text-gradient-light not-italic">{chunks}</em>,
              })}
            </h1>
            <p className="max-w-2xl text-[17px] leading-relaxed text-[#dce8ff] sm:text-lg">
              {t('lead')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/courses"
                className={buttonClasses({ variant: 'light', size: 'lg', className: 'gap-2' })}
              >
                {t('ctaCourses')}
                <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/free-classes"
                className={buttonClasses({ variant: 'outlineLight', size: 'lg' })}
              >
                {t('ctaFree')}
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-[0_24px_48px_-28px_rgb(2_16_48/0.8)] backdrop-blur-md">
            <h2 className="mb-4 text-xs font-semibold tracking-[0.14em] text-[#dce8ff] uppercase">
              {t('highlights.label')}
            </h2>
            <ul className="flex flex-col gap-4">
              {(['tracks', 'recorded', 'doubts'] as const).map((key) => (
                <li key={key} className="flex items-start gap-3 text-[17px] text-white">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/25">
                    <CircleCheck aria-hidden="true" className="size-4 text-accent-light" />
                  </span>
                  {t(`highlights.${key}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </HeroSection>

      <section
        aria-labelledby="about-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16"
      >
        <SectionHeading id="about-heading" title={t('about.title')} body={t('about.lead')} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {about.map(({ key, Icon, tile }) => (
            <li
              key={key}
              className="flex flex-col gap-3 rounded-[20px] border border-line/70 bg-paper p-5 shadow-card"
            >
              <span className={cn('flex size-12 items-center justify-center rounded-2xl', tile)}>
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <h3 className="font-display text-lg font-semibold text-ink">
                {t(`about.${key}.title`)}
              </h3>
              <p className="text-[15px] leading-relaxed text-muted">{t(`about.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-heading" className="page-glow border-y border-line/70">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <SectionHeading id="how-heading" title={t('how.title')} />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((key, index) => (
              <li
                key={key}
                className="flex flex-col gap-3 rounded-[20px] bg-paper/80 p-5 shadow-card backdrop-blur"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full bg-linear-to-br from-brand-bright to-brand-strong font-display font-bold text-white shadow-glow"
                >
                  {index + 1}
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {t(`how.${key}.title`)}
                </h3>
                <p className="text-[15px] leading-relaxed text-muted">{t(`how.${key}.body`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="courses-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16"
      >
        <SectionHeading
          id="courses-heading"
          title={t('courses.title')}
          body={t('courses.body')}
          action={<SeeAll href="/courses">{t('courses.all')}</SeeAll>}
        />
        <CourseList limit={3} />
      </section>

      <section
        aria-labelledby="free-heading"
        className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-16"
      >
        <SectionHeading
          id="free-heading"
          title={t('free.title')}
          body={t('free.body')}
          action={<SeeAll href="/free-classes">{t('free.all')}</SeeAll>}
        />
        <FreeClassList limit={6} />
      </section>

      <section
        aria-labelledby="runby-heading"
        className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-16"
      >
        <div className="grid gap-6 rounded-[24px] border border-line/70 bg-paper p-6 shadow-card sm:p-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:gap-8">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
            <GraduationCap aria-hidden="true" className="size-7" />
          </span>
          <div className="flex flex-col gap-4">
            <h2 id="runby-heading" className="font-display text-2xl font-bold text-ink">
              {t('runBy.title')}
            </h2>
            <p className="max-w-3xl text-[17px] leading-relaxed text-ink/90">{t('runBy.body')}</p>
            <a
              href={MAIN_SITE_URL}
              className="inline-flex items-center gap-1.5 self-start text-[15px] font-semibold text-brand underline-offset-4 hover:underline"
            >
              {t('runBy.link')}
              <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="join-heading"
        className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20"
      >
        <div className="surface-sig surface-dark relative isolate overflow-hidden rounded-[28px] shadow-[0_24px_48px_-28px_rgb(6_40_90/0.7)]">
          <FlowWaves />
          <div className="flex flex-col gap-6 px-6 py-10 sm:px-10 sm:py-12 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-3">
              <h2
                id="join-heading"
                className="font-display text-2xl font-bold text-white sm:text-3xl"
              >
                {t('join.title')}
              </h2>
              <span aria-hidden="true" className="title-rule" />
              <p className="max-w-xl text-[17px] text-on-dark">{t('join.body')}</p>
            </div>
            <JoinActions />
          </div>
        </div>
      </section>
    </>
  );
}
