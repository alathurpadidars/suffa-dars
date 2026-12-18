import type { Course } from '@suffa/contracts/catalogue';
import { pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { Icon } from '@/components/home/icons';
import { StarField } from '@/components/site/pattern';
import { Link } from '@/i18n/navigation';

// A paid course as the prototype's `.pc` card (design/prototypes/website, `courses()`):
// blue for the Men's course, green for the Women's, with its duration and subjects from
// the catalogue API. The whole card opens the course's page.

const backgrounds = {
  men: 'bg-[linear-gradient(140deg,#0859df,#06285a)]',
  women: 'bg-[linear-gradient(140deg,#178a63,#0b3442)]',
  all: 'bg-[linear-gradient(140deg,#0859df,#06285a)]',
} as const;

export function ProgrammeCard({ course }: { course: Course }) {
  const t = useTranslations('site.courses');
  return (
    <li
      className={`surface-dark relative isolate flex min-h-[280px] flex-col gap-2 overflow-hidden rounded-[28px] p-7 text-white ${backgrounds[course.audience]}`}
    >
      <StarField />
      <span className="mb-2 grid size-14 place-items-center rounded-[18px] bg-white/15">
        <Icon name="cap" className="size-7" />
      </span>
      <h3 className="font-display text-[24px] leading-[1.15] font-bold">
        {/* The whole card is the link. Its focus ring is drawn just inside the card's edge,
            as the card clips anything outside it. */}
        <Link
          href={`/courses/${course.code}`}
          className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-[28px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-white"
        >
          {course.title}
        </Link>
      </h3>
      {course.durationText ? <p className="text-[#d3e2ff]">{course.durationText}</p> : null}
      {course.subjects.length > 0 ? (
        <ul className="mt-1.5 mb-4 flex flex-wrap gap-1.5">
          {course.subjects.map((subject) => (
            <li
              key={subject.id}
              className="rounded-full bg-white/14 px-2.5 py-1 text-[13px] font-semibold"
            >
              {subject.title}
            </li>
          ))}
        </ul>
      ) : null}
      <span
        aria-hidden="true"
        className={pillClasses({ variant: 'white', className: 'mt-auto self-start' })}
      >
        {t('seeCourse')}
        <Icon name="arrow" strokeWidth={2} className="rtl:-scale-x-100" />
      </span>
    </li>
  );
}
