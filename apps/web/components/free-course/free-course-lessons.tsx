'use client';

import type { Course } from '@suffa/contracts/catalogue';
import { useTranslations } from 'next-intl';
import { SubjectCover } from '@/components/brand/subject-cover';
import { leadClass } from '@/components/home/parts';
import { AccessBadge, MediaTypeText } from '@/components/labels';
import { LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useDate } from '@/lib/format';
import { classesOfCourse } from '@/lib/site/catalogue';
import { FREE_CLASSES_LIVE } from '@/lib/site/free-classes';
import { useFreeClasses } from '@/lib/site/queries';

/**
 * The lessons (or audio parts) of a free course: the prototype's `.les` rows. They come
 * from the free classes list (GET /v1/classes?access=free, still PROPOSED in
 * packages/contracts/src/catalogue.ts), matched to the course by subject. Each row opens
 * the class page that already exists (/classes/{id}), which decides who may watch.
 * Until the API serves that list (lib/site/free-classes.ts), the section says the first
 * lesson is being prepared, with nothing to load: no spinner, no error, no layout shift.
 */
export function FreeCourseLessons({ course }: { course: Course }) {
  const t = useTranslations('site.freeCourse');
  if (!FREE_CLASSES_LIVE) {
    return (
      <p className={leadClass}>{course.format === 'audio' ? t('partsEmpty') : t('lessonsEmpty')}</p>
    );
  }
  return <FreeCourseLessonList course={course} />;
}

function FreeCourseLessonList({ course }: { course: Course }) {
  const t = useTranslations('site.freeCourse');
  const tc = useTranslations('site.freeClasses');
  const date = useDate();
  const classes = useFreeClasses();
  const audio = course.format === 'audio';

  if (!classes.data) {
    return (
      <div className="mt-5">
        {classes.isError ? (
          <LoadError
            title={audio ? t('partsError') : t('lessonsError')}
            onRetry={() => void classes.refetch()}
          />
        ) : (
          <Loading label={audio ? t('partsLoading') : t('lessonsLoading')} />
        )}
      </div>
    );
  }

  const items = classesOfCourse(classes.data, course);
  if (items.length === 0) {
    return <p className={leadClass}>{audio ? t('partsEmpty') : t('lessonsEmpty')}</p>;
  }

  return (
    <ol className="mt-5 grid gap-2">
      {items.map((item, index) => (
        <li key={item.id}>
          <Link
            href={`/classes/${item.id}`}
            className="flex items-center gap-3.5 rounded-[18px] border border-line bg-paper py-2.5 ps-2.5 pe-3.5 transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
          >
            <SubjectCover
              code={item.subject.code}
              sizes="76px"
              className="h-12 w-[76px] shrink-0 rounded-xl"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 grid place-items-center bg-[#06285a]/60 font-display text-[15px] font-bold text-white"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
            </SubjectCover>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{item.title}</span>
              <span className="block text-[13.5px] text-muted">
                <MediaTypeText mediaType={item.mediaType} /> ·{' '}
                {tc('published', { date: date(item.publishedAt) })}
              </span>
            </span>
            <AccessBadge accessLevel={item.accessLevel} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
