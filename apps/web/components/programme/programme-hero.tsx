import type { Course } from '@suffa/contracts/catalogue';
import { pillClasses } from '@suffa/ui';
import { useFormatter, useTranslations } from 'next-intl';
import { Icon, type IconName } from '@/components/home/icons';
import { PageHero } from '@/components/site/page-hero';
import { SoonPill } from '@/components/site/site-nav';
import { Link } from '@/i18n/navigation';
import { feesHref } from '@/lib/site/navigation';
import { startDate } from '@/lib/site/programmes';

// The blue top of a paid course's page: `programme()` in
// design/prototypes/website/src/app.js. Everything about the course comes from the
// catalogue API (GET /v1/courses/{code}); only the sentences around it are UI text.

export function ProgrammeHero({ course }: { course: Course }) {
  const t = useTranslations('site.programme');
  const nav = useTranslations('site.nav');
  const format = useFormatter();
  const women = course.audience === 'women';
  const subjects = format.list(
    course.subjects.map((subject) => subject.title),
    { type: 'conjunction' },
  );
  const starts = startDate(course);

  // "1 year. Subjects: Fiqh and Tasawwuf." The Women's course also says who can see it
  // (docs/02 section 2, decision log D-06). Nothing is said about what the fee covers:
  // that is not confirmed yet.
  const lead = [
    course.durationText
      ? t(women ? 'durationWomen' : 'duration', { duration: course.durationText })
      : women
        ? t('privateWomen')
        : null,
    course.subjects.length > 0 ? t('subjects', { subjects }) : null,
  ]
    .filter(Boolean)
    .join(' ');

  const chips: { icon: IconName; text: string }[] = [
    ...(course.subjects.length > 0
      ? [{ icon: 'book' as const, text: t('subjectCount', { count: course.subjects.length }) }]
      : []),
    {
      icon: 'calendar',
      // TODO(hijri): show the Hijri date first ("1 Ramadan 1448 · about 8 Feb 2027") once
      // packages/hijri exists; the API sends the Gregorian date only.
      text: starts
        ? t('begins', {
            date: format.dateTime(starts, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              timeZone: 'UTC',
            }),
          })
        : t('beginsUnknown'),
    },
  ];

  return (
    <PageHero
      title={course.title}
      lead={lead || undefined}
      crumbs={[{ label: nav('courses'), href: '/courses' }, { label: course.title }]}
    >
      {/* TODO(academic): the summary is written by the academic team; null until then. */}
      {course.summary ? (
        <p className="mt-3 max-w-[60ch] text-lg text-[#d3e2ff]">{course.summary}</p>
      ) : null}
      <ul className="mt-5 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li
            key={chip.icon}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/10 px-3.5 py-[7px] text-sm font-semibold"
          >
            <Icon name={chip.icon} strokeWidth={2} className="size-[17px] text-[#7ef0c8]" />
            {chip.text}
          </li>
        ))}
      </ul>
      <div className="mt-[30px] flex flex-wrap gap-3">
        {/* Joining needs enrolment and payment (issues #30, #31 and #37). */}
        <SoonPill tone="dark" label={t('join', { course: course.title })} />
        {/* Opens the Fees page at this course's plans. */}
        <Link href={feesHref(course.code)} className={pillClasses({ variant: 'glass' })}>
          {t('seeFees')}
        </Link>
      </div>
    </PageHero>
  );
}
