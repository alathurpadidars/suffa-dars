import type { Course } from '@suffa/contracts/catalogue';
import { pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { SubjectCover } from '@/components/brand/subject-cover';
import { Icon } from '@/components/home/icons';
import { h2Class, wrap } from '@/components/home/parts';
import { AudienceText } from '@/components/labels';
import { boxClass, sectionClass } from '@/components/programme/programme-sections';
import { ApplyPanel } from '@/components/site/course-detail';
import { PageHero } from '@/components/site/page-hero';
import { SoonPill } from '@/components/site/site-nav';
import { Link } from '@/i18n/navigation';
import { coverCode } from '@/lib/site/catalogue';
import { FREE_CLASSES_LIVE } from '@/lib/site/free-classes';
import { FreeCourseLessons } from './free-course-lessons';

// The page of a free course (Tahseen, Qasas: decision log D-02), built to `course(id)` in
// design/prototypes/website/src/app.js. Everything about the course comes from the
// catalogue API (GET /v1/courses/{code}); the lessons come from the free classes list.
// Not shown, because nothing confirms them yet: how many lessons are planned, the class
// day, the length of a lesson and who teaches it.

export function FreeCoursePage({ course }: { course: Course }) {
  const t = useTranslations('site.freeCourse');
  const nav = useTranslations('site.nav');
  const audio = course.format === 'audio';
  const formatLabel = audio ? t('formatAudio') : t('formatVideo');
  const titleId = `free-course-${course.code}-lessons`;

  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero
        title={course.title}
        // TODO(academic): the summary is written by the academic team; null until then.
        lead={course.summary ?? undefined}
        crumbs={[{ label: nav('courses'), href: '/courses' }, { label: course.title }]}
        side={
          <SubjectCover
            code={coverCode(course)}
            priority
            sizes="(min-width: 861px) 40vw, 440px"
            className="aspect-[16/10] w-full rounded-[24px] shadow-[0_30px_60px_-30px_#000] min-[861px]:rotate-2 max-[860px]:max-w-[440px]"
          />
        }
      >
        <ul className="mt-5 flex flex-wrap gap-2">
          <li className={chipClass}>
            <Icon name={audio ? 'audio' : 'play'} strokeWidth={2} className={chipIconClass} />
            {formatLabel}
          </li>
          <li className={chipClass}>
            <Icon name="check" strokeWidth={2} className={chipIconClass} />
            {t('free')}
          </li>
        </ul>
        <div className="mt-[30px] flex flex-wrap gap-3">
          {/* Watching needs the lesson player and sign-in (issues #27 and #36). */}
          <SoonPill tone="dark" label={audio ? t('listen') : t('watch')} />
          {/* Left out until the API serves the free classes (lib/site/free-classes.ts). */}
          {FREE_CLASSES_LIVE ? (
            <Link href="/free-classes" className={pillClasses({ variant: 'glass' })}>
              {t('allFree')}
            </Link>
          ) : null}
        </div>
      </PageHero>

      <div className={sectionClass}>
        <div
          className={`${wrap} grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-8 max-[900px]:grid-cols-1`}
        >
          <section aria-labelledby={titleId}>
            <h2 id={titleId} className={h2Class}>
              {audio ? t('partsTitle') : t('lessonsTitle')}
            </h2>
            <FreeCourseLessons course={course} />
          </section>
          <div className="grid gap-4">
            <section aria-labelledby={`${titleId}-about`} className={boxClass}>
              <h3 id={`${titleId}-about`} className="font-display text-[22px] font-bold">
                {course.title}
              </h3>
              <dl className="mt-3">
                {[
                  { term: t('format'), value: formatLabel },
                  { term: t('audience'), value: <AudienceText audience={course.audience} /> },
                  { term: t('access'), value: t('free') },
                ].map((row) => (
                  <div
                    key={row.term}
                    className="flex justify-between gap-4 border-b border-line py-3 text-[15px] last:border-b-0"
                  >
                    <dt className="text-muted">{row.term}</dt>
                    <dd className="text-end font-bold">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            {/* Joining as before: "Admissions open soon" in production; sign-in and
                "Join for free" only in the development preview (lib/preview-access.ts). */}
            <ApplyPanel course={course} />
          </div>
        </div>
      </div>
    </div>
  );
}

const chipClass =
  'inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/10 px-3.5 py-[7px] text-sm font-semibold';
const chipIconClass = 'size-[17px] text-[#7ef0c8]';
