'use client';

import type { Course, PublicClass } from '@suffa/contracts/catalogue';
import { Badge, buttonClasses } from '@suffa/ui';
import { ArrowRight, AudioLines, CalendarDays, Clock, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CourseBand } from '@/components/brand/course-band';
import { SubjectCover } from '@/components/brand/subject-cover';
import { AccessBadge, AudienceText, FeeText, MediaTypeText } from '@/components/labels';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useDate } from '@/lib/format';
import { useCourses, useFreeClasses } from '@/lib/site/queries';

/** A course as the V12 app shows it: a coloured band with the title, then the facts. */
export function CourseCard({ course }: { course: Course }) {
  const t = useTranslations('site.courses');
  const date = useDate();
  return (
    <li className="flex flex-col overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card">
      <CourseBand audience={course.audience} className="flex flex-col gap-4 px-5 pt-5 pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="onDark">
            <AudienceText audience={course.audience} />
          </Badge>
          {course.isFree ? (
            <Badge tone="accent">
              <FeeText course={course} />
            </Badge>
          ) : null}
        </div>
        <h3 className="max-w-[90%] font-display text-xl leading-snug font-semibold text-white">
          {course.title}
        </h3>
      </CourseBand>
      <div className="flex flex-1 flex-col gap-4 px-5 py-5">
        <ul className="flex flex-col gap-2 text-sm text-muted">
          {course.startsOn ? (
            <li className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-brand" />
              {t('starts', { date: date(course.startsOn) })}
            </li>
          ) : null}
          {course.durationText ? (
            <li className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 shrink-0 text-brand" />
              {t('duration', { duration: course.durationText })}
            </li>
          ) : null}
        </ul>
        {course.subjects.length > 0 ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t('subjects')}
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {course.subjects.map((subject) => (
                <li
                  key={subject.id}
                  className="rounded-full bg-brand-tint px-2.5 py-1 text-[13px] font-medium text-brand"
                >
                  {subject.title}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <span className="font-display text-[15px] font-semibold text-ink">
            <FeeText course={course} />
          </span>
          <Link
            href={`/courses/${course.code}`}
            aria-label={t('viewLabel', { title: course.title })}
            className={buttonClasses({ variant: 'accent', size: 'sm', className: 'gap-1.5' })}
          >
            {t('view')}
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </li>
  );
}

/** A free class as a cover card: the subject's picture, a play mark, then the title. */
export function ClassCard({ item, href }: { item: PublicClass; href: string }) {
  const t = useTranslations('site.freeClasses');
  const date = useDate();
  const Icon = item.mediaType === 'audio' ? AudioLines : Play;
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card transition-transform hover:-translate-y-0.5">
      <SubjectCover code={item.subject.code} className="aspect-[16/10]" shade>
        <span className="absolute start-3 top-3">
          <AccessBadge accessLevel={item.accessLevel} />
        </span>
        <span
          aria-hidden="true"
          className="absolute end-3 bottom-3 flex size-11 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur transition-transform group-hover:scale-105"
        >
          <Icon className="size-5 fill-current" />
        </span>
        <span className="absolute start-3 bottom-3 max-w-[70%] truncate text-[13px] font-semibold text-white">
          {item.subject.title}
        </span>
      </SubjectCover>
      <div className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-4">
        <h3 className="leading-snug font-semibold text-ink">
          {/* The whole card is the link; the title names it. */}
          <Link href={href} className="after:absolute after:inset-0 hover:text-brand">
            {item.title}
          </Link>
        </h3>
        <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <MediaTypeText mediaType={item.mediaType} />
          <span>{t('published', { date: date(item.publishedAt) })}</span>
        </p>
      </div>
    </li>
  );
}

/** Courses as cards. `limit` shows only the first few (on the home page). */
export function CourseList({ limit }: { limit?: number }) {
  const t = useTranslations('site.courses');
  const courses = useCourses();
  if (!courses.data) {
    return courses.isError ? (
      <LoadError title={t('loadError')} onRetry={() => void courses.refetch()} />
    ) : (
      <Loading label={t('loading')} />
    );
  }
  if (courses.data.length === 0) return <EmptyState title={t('empty')} />;
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {courses.data.slice(0, limit).map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </ul>
  );
}

export function FreeClassList({ limit }: { limit?: number }) {
  const t = useTranslations('site.freeClasses');
  const classes = useFreeClasses();
  if (!classes.data) {
    return classes.isError ? (
      <LoadError title={t('loadError')} onRetry={() => void classes.refetch()} />
    ) : (
      <Loading label={t('loading')} />
    );
  }
  if (classes.data.length === 0) return <EmptyState title={t('empty')} />;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {classes.data.slice(0, limit).map((item) => (
        <ClassCard key={item.id} item={item} href={`/classes/${item.id}`} />
      ))}
    </ul>
  );
}
