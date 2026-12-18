import type { Course } from '@suffa/contracts/catalogue';
import { cn } from '@suffa/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useId } from 'react';
import { SubjectCover } from '@/components/brand/subject-cover';
import { Icon, type IconName } from '@/components/home/icons';
import { h2Class, leadClass, wrap } from '@/components/home/parts';
import { SoonPill } from '@/components/site/site-nav';
import { formatMoney, sortPlans } from '@/lib/plans';
import { subjectColour } from '@/lib/site/subjects';

// The sections under a paid course's hero, as in `programme()` of the approved website
// prototype (design/prototypes/website/src/app.js): the subjects, "What you get", the
// fees and, for the Women's course, the privacy note. The course data comes from the
// catalogue API; nothing here is course text from the academic team.

/** The prototype's `.box`: a white card with a soft shadow. */
export const boxClass =
  'rounded-[24px] border border-line bg-paper p-[clamp(18px,3vw,28px)] shadow-[0_18px_40px_-28px_#0b1f4b66]';
const boxTitle = 'font-display text-[28px] leading-[1.1] font-bold';
export const sectionClass = 'py-[clamp(40px,5vw,72px)]';

/** "Subjects in this course": one card per subject the API lists. */
export function ProgrammeSubjects({ course }: { course: Course }) {
  const t = useTranslations('site.programme');
  const titleId = useId();
  const kind = course.format === 'audio' ? t('formatAudio') : t('formatVideo');

  return (
    <section aria-labelledby={titleId} className={sectionClass}>
      <div className={wrap}>
        <h2 id={titleId} className={h2Class}>
          {t('subjectsTitle')}
        </h2>
        {course.subjects.length > 0 ? (
          <ul className={cn('mt-6 grid gap-4', subjectGrid(course.subjects.length))}>
            {course.subjects.map((subject) => (
              <li
                key={subject.id}
                className="flex flex-col overflow-hidden rounded-[22px] border border-line bg-paper shadow-[0_18px_40px_-28px_#0b1f4b66]"
              >
                <SubjectCover
                  code={subject.code}
                  sizes="(min-width: 1001px) 25vw, 50vw"
                  className="aspect-[16/10]"
                >
                  <span
                    className="absolute start-2.5 top-2.5 rounded-full px-2.5 py-1 text-xs font-bold text-white uppercase"
                    style={{ backgroundColor: subjectColour(subject.code) }}
                  >
                    {t('inCourse')}
                  </span>
                </SubjectCover>
                <div className="px-4 pt-3.5 pb-4">
                  <h3 className="font-display text-base font-semibold">{subject.title}</h3>
                  <p className="text-[13.5px] text-muted">{kind}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={leadClass}>{t('noSubjects')}</p>
        )}
      </div>
    </section>
  );
}

/**
 * Columns for the subject cards, from how many subjects the API gives the course. Four in
 * a row is the prototype's layout; fewer subjects get fewer columns, so no card stretches
 * wide and no column stands empty. Two sit over the "What you get" column below them.
 */
export function subjectGrid(count: number): string {
  if (count <= 1) return 'max-w-[360px] grid-cols-1';
  if (count === 2) return 'grid-cols-2 min-[901px]:w-[calc((100%_-_2rem)*1.6/2.6)]';
  if (count === 3) return 'grid-cols-3 max-[720px]:grid-cols-2';
  return 'grid-cols-4 max-[1000px]:grid-cols-2';
}

/**
 * "What you get", kept to what is confirmed: recorded lessons (decision log D-05). The
 * prototype also lists live sessions, a chat with each ustad and receipts; those wait
 * for the live-class phase, the doubts module and payments, so they are not promised.
 */
export function ProgrammeBenefits() {
  const t = useTranslations('site.programme');
  const titleId = useId();
  const items: { icon: IconName; title: string; body: string }[] = [
    { icon: 'play', title: t('recordedTitle'), body: t('recordedBody') },
  ];

  return (
    <section aria-labelledby={titleId} className={boxClass}>
      <h2 id={titleId} className={boxTitle}>
        {t('getTitle')}
      </h2>
      <ul className="mt-7 grid gap-3.5">
        {items.map((item) => (
          <li key={item.icon} className="flex items-start gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-brand-tint text-brand-ink">
              <Icon name={item.icon} />
            </span>
            <span>
              <b className="block font-semibold">{item.title}</b>
              <span className="text-[15px] text-muted">{item.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The fees box: each plan the API has on sale, with its price. Choosing a plan needs
 * enrolment and payment (issues #30, #31 and #37), so the button says "Soon".
 */
export function ProgrammeFees({ course }: { course: Course }) {
  const t = useTranslations('site.programme');
  const plan = useTranslations('site.plans');
  const locale = useLocale();
  const titleId = useId();
  const plans = sortPlans(course.plans);

  return (
    <section aria-labelledby={titleId} className={boxClass}>
      <h2 id={titleId} className="font-display text-xl font-semibold">
        {t('feesTitle')}
      </h2>
      {plans.length > 0 ? (
        <>
          <dl className="mt-1">
            {plans.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-4 border-b border-line py-3 text-[15px] last:border-b-0"
              >
                <dt className="text-muted">{plan('title', { months: item.months })}</dt>
                <dd className="text-end font-bold">
                  {formatMoney(item.priceMinor, item.currency, locale)}
                </dd>
              </div>
            ))}
          </dl>
          <SoonPill label={t('choosePlan')} className="mt-5 w-full" />
        </>
      ) : (
        <p className="mt-3 text-[15px] text-muted">{t('noPlans')}</p>
      )}
    </section>
  );
}

/** The Women's course note: who can see its classes, students and doubts (D-06). */
export function PrivateCourseNote() {
  const t = useTranslations('site.programme');
  return (
    <div className={boxClass}>
      <Icon name="shield" className="text-brand-ink" />
      <p className="mt-2">
        <b>{t('privateTitle')}</b> <span className="text-muted">{t('privateBody')}</span>
      </p>
    </div>
  );
}
