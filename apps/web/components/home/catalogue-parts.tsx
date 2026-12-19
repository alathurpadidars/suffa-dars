'use client';

import { cn, pillClasses } from '@suffa/ui';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { apiMode } from '@/lib/api/mode';
import { useMoney } from '@/lib/format';
import { daysUntil, type HomeCatalogue, homeCatalogue } from '@/lib/site/home-catalogue';
import { FREE_COURSES, SUBJECTS, type SubjectId, subjectCover } from '@/lib/site/home-sample';
import { useCourses } from '@/lib/site/queries';
import { Icon } from './icons';

// The parts of the home page that come from GET /v1/courses (#99). The rest of
// the page renders on the server; these fill in once the catalogue arrives.

/** The catalogue, or null while it loads or when it cannot be loaded. */
function useHomeCatalogue(): { catalogue: HomeCatalogue | null; loading: boolean } {
  const courses = useCourses();
  return {
    catalogue: courses.data ? homeCatalogue(courses.data) : null,
    loading: courses.isPending,
  };
}

/** "Two courses, free for life": the free courses from the API. */
export function FreeCourseCards({ altLang }: { altLang: 'ml' | 'en' }) {
  const t = useTranslations('site.home.free');
  const ts = useTranslations('site.home.subjects');
  const { catalogue } = useHomeCatalogue();
  // Until the catalogue arrives: the two free courses of the design.
  const list =
    catalogue?.freeCourses ??
    FREE_COURSES.map(({ id, kind }) => ({ id, format: kind as 'video' | 'audio' }));

  return (
    <ul className="grid grid-cols-2 gap-5 max-[720px]:grid-cols-1">
      {list.map(({ id, format }) => (
        <li
          key={id}
          className="relative flex flex-col overflow-hidden rounded-[26px] border border-line bg-paper transition-transform duration-200 hover:-translate-y-1"
        >
          <div className="relative aspect-[16/8] overflow-hidden">
            <Image
              src={subjectCover(id)}
              alt=""
              fill
              sizes="(min-width: 721px) 50vw, 100vw"
              className="object-cover"
            />
            <span className="absolute start-3.5 top-3.5 rounded-full bg-accent px-3 py-[5px] text-[13px] font-bold text-on-accent">
              {t('tag')}
            </span>
            <span className="absolute end-3.5 bottom-3.5 flex items-center gap-1.5 rounded-full bg-navy/80 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-[6px]">
              <Icon name={format === 'audio' ? 'audio' : 'play'} />
              {format === 'audio' ? t('audioBook') : t('video')}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-1.5 px-[22px] pt-5 pb-6">
            <h3 className="font-display text-[22px] leading-[1.15] font-bold">
              {/* The whole card opens the free classes; the title names the link. */}
              <Link href="/free-classes" className="after:absolute after:inset-0">
                {ts(`${id}.name`)}
              </Link>
            </h3>
            <span lang={altLang} className="text-[15px] text-muted">
              {ts(`${id}.alt`)}
            </span>
            {id === 'tahseen' || id === 'qasas' ? (
              <p className="text-muted">{t(`${id}About`)}</p>
            ) : null}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3.5">
              <span className="text-sm text-muted">
                {format === 'audio' ? t('audioFree') : t('videoFree')}
              </span>
              <span aria-hidden="true" className={pillClasses()}>
                {t('start')}
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The subject cover cards of "The full course". */
export function SubjectCards() {
  const ts = useTranslations('site.home.subjects');
  const { catalogue } = useHomeCatalogue();
  const ids: readonly SubjectId[] = catalogue?.subjects ?? SUBJECTS.map((subject) => subject.id);

  return (
    <ul className="grid grid-cols-2 gap-3.5">
      {ids.map((id) => (
        <li key={id} className="overflow-hidden rounded-[22px] border border-white/15 bg-white/7">
          <Image
            src={subjectCover(id)}
            alt=""
            sizes="(min-width: 901px) 25vw, 50vw"
            className="aspect-[16/10] h-auto w-full object-cover"
          />
          <div className="px-3.5 pt-3 pb-3.5">
            <b className="block font-display text-base font-semibold">{ts(`${id}.name`)}</b>
            <small className="text-[13.5px] text-(color:--suffa-banner-body)">
              {ts(`${id}.meta`)}
            </small>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The fee cards: the plans of the paid course, or "to be announced" when it has none. */
export function FeePlanCards() {
  const t = useTranslations('site.home.fees');
  const money = useMoney();
  const { catalogue, loading } = useHomeCatalogue();
  const plans = catalogue?.plans ?? [];

  if (!loading && plans.length === 0) {
    return (
      <>
        <p className="rounded-[26px] border border-line bg-paper px-6 py-7 font-display text-2xl leading-tight font-bold">
          {t('toBeAnnounced')}
        </p>
        <FeeNote text={t('announcedNote')} />
      </>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-3 gap-[18px] max-[900px]:grid-cols-1" aria-busy={loading}>
        {plans.map((plan) => (
          <li
            key={plan.id}
            className={cn(
              'relative flex flex-col gap-1.5 rounded-[26px] bg-paper px-6 py-7',
              plan.best ? 'border-2 border-brand' : 'border border-line',
            )}
          >
            {plan.best ? (
              <span className="absolute -top-[13px] start-6 rounded-full bg-brand px-3 py-1 text-[13px] font-semibold text-white">
                {t('best')}
              </span>
            ) : null}
            <h3 className="font-display text-lg leading-[1.15] font-bold">
              {plan.label ? t(`plans.${plan.label}`) : t('months', { count: plan.months })}
            </h3>
            <p className="mt-2.5 font-display text-[40px] leading-none font-bold">
              {money(plan.amountMinor)}{' '}
              <small className="font-sans text-[15px] font-medium text-muted">
                {plan.timesAYear > 1 ? t('timesAYear', { count: plan.timesAYear }) : t('once')}
              </small>
            </p>
            {plan.regularMinor > plan.amountMinor ? (
              <span>
                <s className="text-[15px] text-muted">{money(plan.regularMinor)}</s>{' '}
                <span className="text-[15px] font-semibold text-accent-ink">
                  {t('save', { amount: money(plan.regularMinor - plan.amountMinor) })}
                </span>
              </span>
            ) : (
              <span className="text-[15px] text-muted">{t('payAsYouGo')}</span>
            )}
            <ul className="mt-3.5 mb-5 grid gap-2 text-[15px]">
              {(['subjects', 'live', 'receipts'] as const).map((key) => (
                <li key={key} className="flex items-start gap-2">
                  <Icon
                    name="check"
                    strokeWidth={2}
                    className="mt-[3px] size-[18px] text-accent-ink"
                  />
                  {t(`features.${key}`)}
                </li>
              ))}
            </ul>
            <Link
              href="/#app"
              className={pillClasses({
                variant: plan.best ? 'solid' : 'outline',
                className: 'mt-auto',
              })}
            >
              {t('choose')}
            </Link>
          </li>
        ))}
      </ul>
      {/* The sample catalogue's prices are the seed's, not announced fees. */}
      {apiMode() === 'mock' ? <FeeNote text={t('sampleNote')} /> : null}
    </>
  );
}

function FeeNote({ text }: { text: string }) {
  return (
    <p className="mt-5 flex items-center gap-2 text-sm text-muted">
      <Icon name="info" className="size-[18px]" />
      {text}
    </p>
  );
}

/** Days from today (the visitor's own calendar) to the first class day of the next batch. */
export function Countdown() {
  const t = useTranslations('site.home.hero');
  const { catalogue } = useHomeCatalogue();
  const firstDay = catalogue?.firstClassDay ?? null;
  // Worked out after loading, so the page can be built ahead and never shows a stale count.
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    if (!firstDay) return;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    setDays(daysUntil(firstDay, today));
  }, [firstDay]);
  const begun = days !== null && days <= 0;

  return (
    <div className="flex flex-col">
      <b className="font-display text-[30px] leading-none font-bold text-(color:--suffa-banner-highlight)">
        {days === null ? '—' : begun ? t('begun') : days}
      </b>
      <small className="mt-1.5 text-sm text-(color:--suffa-banner-caption)">
        {begun ? t('begunNote') : t('daysLeft', { count: days ?? 0 })}
      </small>
    </div>
  );
}
