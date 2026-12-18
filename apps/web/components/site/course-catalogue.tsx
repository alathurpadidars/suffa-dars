import type { Course } from '@suffa/contracts/catalogue';
import { cn, pillClasses } from '@suffa/ui';
import { useFormatter, useTranslations } from 'next-intl';
import { SubjectCover } from '@/components/brand/subject-cover';
import { FreeCourseCard } from '@/components/free-course/free-course-card';
import { h2Class, leadClass, wrap } from '@/components/home/parts';
import { ProgrammeCard } from '@/components/programme/programme-card';
import { boxClass, sectionClass } from '@/components/programme/programme-sections';
import { Link } from '@/i18n/navigation';
import { coverCode, splitCatalogue, subjectTitles } from '@/lib/site/catalogue';
import { DESTINATIONS } from '@/lib/site/navigation';
import { PageHero } from './page-hero';

// The course list (/courses), built to `courses()` in design/prototypes/website/src/app.js:
// the free courses, then the paid courses, then how they differ. Every course comes from
// the catalogue API (GET /v1/courses); free or paid is the API's `isFree`. A Server
// Component: no JavaScript is sent for it.

export function CourseCatalogue({ courses }: { courses: readonly Course[] }) {
  const t = useTranslations('site.courses');
  const { free, paid } = splitCatalogue(courses);

  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={t('title')} lead={t('description')} crumbs={[{ label: t('title') }]} />
      {courses.length === 0 ? (
        <div className={sectionClass}>
          <div className={wrap}>
            <p role="status" className={`${boxClass} max-w-[640px] text-[17px]`}>
              {t('empty')}
            </p>
          </div>
        </div>
      ) : null}
      {free.length > 0 ? (
        <section aria-labelledby="free-courses" className={sectionClass}>
          <div className={wrap}>
            <h2 id="free-courses" className={h2Class}>
              {t('freeTitle')}
            </h2>
            <p className={leadClass}>{t('freeLead')}</p>
            <FreeCourseList courses={free} className="mt-6" />
          </div>
        </section>
      ) : null}
      {paid.length > 0 ? (
        <section
          aria-labelledby="paid-courses"
          className={`${sectionClass} ${free.length > 0 ? 'pt-0' : ''}`}
        >
          <div className={wrap}>
            <h2 id="paid-courses" className={h2Class}>
              {t('paidTitle')}
            </h2>
            <p className={leadClass}>{t('paidLead')}</p>
            <ul className="mt-6 grid grid-cols-2 gap-5 max-[760px]:grid-cols-1">
              {paid.map((course) => (
                <ProgrammeCard key={course.id} course={course} />
              ))}
            </ul>
            {free.length > 0 ? <CompareCourses free={free} paid={paid} /> : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

/**
 * The free courses as the prototype's cover cards, each opening its course page. Shared
 * with the home page. The summary is the API's (TODO(academic): written by the academic
 * team), and the card leaves it out while it is null.
 */
export function FreeCourseList({
  courses,
  action,
  className,
}: {
  courses: readonly Course[];
  /** The button text on each card: "Open course" unless the page gives its own. */
  action?: string;
  className?: string;
}) {
  const t = useTranslations('site.courses');
  return (
    <ul className={cn('grid grid-cols-2 gap-5 max-[720px]:grid-cols-1', className)}>
      {courses.map((course) => (
        <FreeCourseCard
          key={course.id}
          href={`/courses/${course.code}`}
          title={course.title}
          about={course.summary}
          cover={
            <SubjectCover
              code={coverCode(course)}
              sizes="(min-width: 721px) 50vw, 100vw"
              className="size-full"
            />
          }
          tag={t('tag')}
          format={course.format}
          formatLabel={course.format === 'audio' ? t('formatAudio') : t('formatVideo')}
          action={action ?? t('open')}
        />
      ))}
    </ul>
  );
}

/**
 * The prototype's comparison table, with only what the API data shows: subjects, format,
 * who can join and the fee. No row about live classes or asking an ustad: neither is
 * confirmed for launch (decision log D-05).
 */
function CompareCourses({ free, paid }: { free: Course[]; paid: Course[] }) {
  const t = useTranslations('site.courses');
  const audience = useTranslations('common.labels.audience');
  const format = useFormatter();
  const list = (items: string[]) => format.list(items, { type: 'conjunction' });
  const distinct = (items: string[]) => [...new Set(items)];

  const rows = [
    { key: t('compareSubjects'), free: list(subjectTitles(free)), paid: list(subjectTitles(paid)) },
    {
      key: t('compareFormat'),
      free: list(
        distinct(free.map((c) => (c.format === 'audio' ? t('formatAudio') : t('formatVideo')))),
      ),
      paid: t('recorded'),
    },
    {
      key: t('compareWho'),
      free: list(distinct(free.map((course) => audience(course.audience)))),
      paid: format.list(distinct(paid.map((course) => audience(course.audience))), {
        type: 'disjunction',
      }),
    },
    {
      key: t('compareFee'),
      free: t('free'),
      paid: (
        <Link
          href={DESTINATIONS.fees.href}
          className={pillClasses({ variant: 'outline', size: 'sm' })}
        >
          {t('seeFees')}
        </Link>
      ),
    },
  ];

  return (
    <div className={`${boxClass} mt-6 overflow-x-auto`}>
      <table className="w-full border-collapse text-[15px]">
        <caption className="sr-only">{t('compareCaption')}</caption>
        <thead>
          <tr>
            <td className="border-b border-line" />
            <th scope="col" className={`${cell} font-display text-sm font-semibold text-muted`}>
              {t('compareFree')}
            </th>
            <th scope="col" className={`${cell} font-display text-sm font-semibold text-muted`}>
              {t('comparePaid')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row" className={`${cell} font-bold`}>
                {row.key}
              </th>
              <td className={`${cell} text-muted`}>{row.free}</td>
              <td className={cell}>{row.paid}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const cell = 'border-b border-line px-3 py-3.5 text-start align-middle';

/** The catalogue API did not answer: say so, and offer to load the page again. */
export function CourseCatalogueError() {
  const t = useTranslations('site.courses');
  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={t('title')} crumbs={[{ label: t('title') }]} />
      <div className={sectionClass}>
        <div className={wrap}>
          <div role="alert" className={`${boxClass} max-w-[640px]`}>
            <p className="text-[17px]">{t('loadError')}</p>
            <Link href="/courses" className={pillClasses({ variant: 'solid', className: 'mt-5' })}>
              {t('retry')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
