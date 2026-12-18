import type { Course } from '@suffa/contracts/catalogue';
import { pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { wrap } from '@/components/home/parts';
import { PageHero } from '@/components/site/page-hero';
import { Link } from '@/i18n/navigation';
import { ProgrammeHero } from './programme-hero';
import {
  boxClass,
  PrivateCourseNote,
  ProgrammeBenefits,
  ProgrammeFees,
  ProgrammeSubjects,
  sectionClass,
} from './programme-sections';

// The page of a paid course, the Men's or the Women's course (decision log D-02), built
// to `programme()` in design/prototypes/website/src/app.js. One layout for both: what
// differs (title, duration, subjects, plans, the Women's privacy note) comes from the
// course the catalogue API returns. Server Component: no JavaScript is sent for it.

export function ProgrammePage({ course }: { course: Course }) {
  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <ProgrammeHero course={course} />
      <ProgrammeSubjects course={course} />
      <div className={`${sectionClass} pt-0`}>
        <div
          className={`${wrap} grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-8 max-[900px]:grid-cols-1`}
        >
          <ProgrammeBenefits />
          <aside className="grid gap-4 min-[901px]:sticky min-[901px]:top-24">
            <ProgrammeFees course={course} />
            {course.audience === 'women' ? <PrivateCourseNote /> : null}
          </aside>
        </div>
      </div>
    </div>
  );
}

/**
 * The catalogue API did not answer. Says so plainly and offers to load the page again;
 * nothing about the course is guessed. Any course page (free or paid) uses it. At least
 * one screen tall, as the loading state before it, so the footer does not jump into view.
 */
export function ProgrammeError({ code }: { code: string }) {
  const t = useTranslations('site.programme');
  const nav = useTranslations('site.nav');
  return (
    <div className="theme-auto min-h-dvh bg-paper-alt text-ink">
      <PageHero title={t('errorTitle')} crumbs={[{ label: nav('courses'), href: '/courses' }]} />
      <div className={sectionClass}>
        <div className={wrap}>
          <div role="alert" className={`${boxClass} max-w-[640px]`}>
            <p className="text-[17px]">{t('errorBody')}</p>
            <Link
              href={`/courses/${code}`}
              className={pillClasses({ variant: 'solid', className: 'mt-5' })}
            >
              {t('retry')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
