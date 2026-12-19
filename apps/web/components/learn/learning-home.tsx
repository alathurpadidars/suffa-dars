'use client';

import type { MyCourse } from '@suffa/contracts/learner';
import { Badge, buttonClasses, Notice } from '@suffa/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CourseBand } from '@/components/brand/course-band';
import { FlowWaves } from '@/components/brand/flow-waves';
import { AudienceText, EnrolmentStatusBadge } from '@/components/labels';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useLearning, useMe } from '@/lib/learn/queries';
import { ClassCoverCard } from './class-row';

function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 id={id} className="font-display text-xl font-bold text-ink">
        {children}
      </h2>
      <span aria-hidden="true" className="title-rule-light" />
    </div>
  );
}

export function LearningHome() {
  const t = useTranslations('learn.home');
  const me = useMe();
  const learning = useLearning();
  const data = learning.data;
  const name = me.data?.fullName ?? '';

  return (
    <div className="flex flex-col gap-9">
      <section className="surface-sig surface-dark relative isolate overflow-hidden rounded-[28px] px-5 py-6 shadow-[0_24px_48px_-30px_var(--suffa-navy-shadow)] sm:px-8 sm:py-8">
        <FlowWaves />
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 font-display text-2xl font-bold text-white backdrop-blur"
          >
            {name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t('greeting', { name })}
            </h1>
            <p className="text-[15px] text-on-dark">{t('lead')}</p>
          </div>
        </div>
      </section>

      {!data ? (
        learning.isError ? (
          <LoadError onRetry={() => void learning.refetch()} />
        ) : (
          <Loading />
        )
      ) : (
        <>
          <section aria-labelledby="my-courses" className="flex flex-col gap-5">
            <SectionTitle id="my-courses">{t('myCourses')}</SectionTitle>
            {data.courses.length === 0 ? (
              <EmptyState
                title={t('noCoursesTitle')}
                body={t('noCoursesBody')}
                action={
                  <Link href="/courses" className={buttonClasses({ variant: 'accent' })}>
                    {t('browseCourses')}
                  </Link>
                }
              />
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {data.courses.map((item) => (
                  <CourseTile key={item.course.id} item={item} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="free-classes" className="flex flex-col gap-5">
            <SectionTitle id="free-classes">{t('freeClasses')}</SectionTitle>
            {data.freeClasses.length === 0 ? (
              <p className="text-[15px] text-muted">{t('noFreeClasses')}</p>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {data.freeClasses.map((item) => (
                  <ClassCoverCard key={item.id} item={item} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function CourseTile({ item }: { item: MyCourse }) {
  const t = useTranslations('learn.home');
  const pending = item.enrolment.status === 'pending_payment';
  return (
    <li className="flex flex-col overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card">
      <CourseBand audience={item.course.audience} className="flex flex-col gap-3 px-5 pt-4 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="onDark">
            <AudienceText audience={item.course.audience} />
          </Badge>
          <EnrolmentStatusBadge status={item.enrolment.status} />
        </div>
        <h3 className="max-w-[90%] font-display text-lg leading-snug font-semibold text-white">
          {item.course.title}
        </h3>
      </CourseBand>
      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        {pending ? (
          <Notice tone="warning" title={t('pendingTitle')}>
            {t('pendingBody')}
          </Notice>
        ) : (
          <p className="text-sm text-muted">{t('classCount', { count: item.classes.length })}</p>
        )}
        <Link
          href={`/learn/courses/${item.course.code}`}
          aria-label={t('openCourseLabel', { title: item.course.title })}
          className={buttonClasses({
            variant: pending ? 'secondary' : 'accent',
            className: 'mt-auto gap-1.5 self-start',
          })}
        >
          {t('openCourse')}
          <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </li>
  );
}
