import type { Course, Plan } from '@suffa/contracts/catalogue';
import { cn, pillClasses } from '@suffa/ui';
import { useFormatter, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/home/icons';
import { wrap } from '@/components/home/parts';
import { boxClass, sectionClass } from '@/components/programme/programme-sections';
import { PageHero } from '@/components/site/page-hero';
import { SoonPill } from '@/components/site/site-nav';
import { Link } from '@/i18n/navigation';
import { sortPlans } from '@/lib/plans';
import { splitCatalogue } from '@/lib/site/catalogue';
import { FEES_COURSE_PARAM } from '@/lib/site/navigation';
import { FeeCourseTabs } from './fee-course-tabs';
import { PlanCard } from './plan-card';

// The Fees page (/fees), built to `fees()` in design/prototypes/website/src/app.js: the
// Men's / Women's switch, then each plan the catalogue API has on sale for that course
// (GET /v1/courses, `plans`). Prices, list prices and savings are the API's; nothing is
// typed here, and the deprecated `feeMinor` is never read.
//
// Left out until they are decided (docs/decision-log.md):
// - "Most chosen" on a plan: no decision says which plan to feature.
// - Payment methods, receipts and renewal reminders (the prototype's three cards):
//   Razorpay (#31) and receipts (#33) are not built, and whether plans renew is open (D-03).
// - Tax: TODO(lead): whether the prices include tax (D-04, needs the CA).
// - A total for the whole course: a plan pays for its months, not for the course
//   (the Women's course runs two years).

export function FeesPage({
  courses,
  selected,
}: {
  courses: readonly Course[];
  /** The course code from the address ("?course=women"), whose plans open first. */
  selected?: string;
}) {
  const t = useTranslations('site.fees');
  const { free, paid } = splitCatalogue(courses);

  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={t('title')} lead={t('lead')} crumbs={[{ label: t('title') }]} />
      <section aria-labelledby="fee-plans" className={sectionClass}>
        <div className={wrap}>
          <h2 id="fee-plans" className="sr-only">
            {t('plansTitle')}
          </h2>
          {paid.length === 0 ? (
            <p role="status" className={`${boxClass} max-w-[640px] text-[17px]`}>
              {t('empty')}
            </p>
          ) : paid.length === 1 ? (
            <CoursePlans course={paid[0] as Course} />
          ) : (
            <FeeCourseTabs
              label={t('chooseCourse')}
              selected={selected}
              param={FEES_COURSE_PARAM}
              tabs={paid.map((course) => ({
                id: course.code,
                title: course.title,
                panel: <CoursePlans course={course} />,
              }))}
            />
          )}
          <FeeFacts free={free} />
        </div>
      </section>
    </div>
  );
}

/** One course's plans: how long the course runs, then a card per plan. */
export function CoursePlans({ course }: { course: Course }) {
  const t = useTranslations('site.fees');
  const plans = sortPlans(course.plans);
  return (
    <div>
      <p className="max-w-[70ch] text-[17px] text-muted">
        {course.durationText ? (
          <>
            <span className="font-semibold text-ink">
              {t('length', { course: course.title, duration: course.durationText })}
            </span>{' '}
          </>
        ) : null}
        {plans.length > 0 ? t('planNote') : null}
      </p>
      <PlanGrid plans={plans} className="mt-7" />
    </div>
  );
}

/**
 * A card per plan, in the order given, or "not announced yet" when there is none. Shared
 * with the home page's fees section. Choosing a plan needs enrolment and payment (issues
 * #30, #31 and #37), so each card's button says "Soon".
 */
export function PlanGrid({ plans, className }: { plans: readonly Plan[]; className?: string }) {
  const t = useTranslations('site.fees');
  if (plans.length === 0) {
    return <p className={cn(boxClass, 'max-w-[640px] text-[17px]', className)}>{t('noPlans')}</p>;
  }
  return (
    <ul className={cn('grid grid-cols-3 gap-[18px] max-[900px]:grid-cols-1', className)}>
      {plans.map((plan) => (
        <li key={plan.id}>
          <PlanCard plan={plan} action={<SoonPill label={t('choose')} className="w-full" />} />
        </li>
      ))}
    </ul>
  );
}

/** The prototype's three cards, with what the decision log confirms (D-04, D-20, D-02). */
function FeeFacts({ free }: { free: readonly Course[] }) {
  const t = useTranslations('site.fees');
  const format = useFormatter();
  const facts: { icon: IconName; title: string; body: string; extra?: ReactNode }[] = [
    { icon: 'book', title: t('sameTitle'), body: t('sameBody') },
    { icon: 'calendar', title: t('monthsTitle'), body: t('monthsBody') },
  ];
  if (free.length > 0) {
    facts.push({
      icon: 'check',
      title: t('freeTitle'),
      body: t('freeBody', {
        courses: format.list(
          free.map((course) => course.title),
          { type: 'conjunction' },
        ),
      }),
      extra: (
        <Link
          href="/courses"
          className={pillClasses({ variant: 'outline', size: 'sm', className: 'mt-4' })}
        >
          {t('freeLink')}
        </Link>
      ),
    });
  }
  return (
    <ul className="mt-10 grid grid-cols-3 gap-4 max-[900px]:grid-cols-1">
      {facts.map((fact) => (
        <li key={fact.title} className={boxClass}>
          <span className="grid size-11 place-items-center rounded-[14px] bg-brand-tint text-brand-ink">
            <Icon name={fact.icon} />
          </span>
          <h3 className="mt-3.5 font-display text-lg font-bold">{fact.title}</h3>
          <p className="mt-1 text-muted">{fact.body}</p>
          {fact.extra}
        </li>
      ))}
    </ul>
  );
}

/** The catalogue API did not answer: say so, and offer to load the page again. */
export function FeesError() {
  const t = useTranslations('site.fees');
  return (
    <div className="theme-auto min-h-dvh bg-paper-alt text-ink">
      <PageHero title={t('title')} crumbs={[{ label: t('title') }]} />
      <div className={sectionClass}>
        <div className={wrap}>
          <div role="alert" className={`${boxClass} max-w-[640px]`}>
            <p className="text-[17px]">{t('loadError')}</p>
            <Link href="/fees" className={pillClasses({ variant: 'solid', className: 'mt-5' })}>
              {t('retry')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
