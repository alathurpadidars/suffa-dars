'use client';

import { Badge } from '@suffa/ui';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CourseBand } from '@/components/brand/course-band';
import { AudienceText, EnrolmentStatusBadge } from '@/components/labels';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useDate } from '@/lib/format';
import { useLearning } from '@/lib/learn/queries';
import { ClassRow } from './class-row';

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-9 items-center gap-1.5 self-start rounded-full bg-brand-tint ps-2.5 pe-3.5 text-sm font-semibold text-brand hover:bg-brand-soft"
    >
      <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
      {label}
    </Link>
  );
}

export function MyCourseDetail({ code }: { code: string }) {
  const t = useTranslations('learn.course');
  const date = useDate();
  const learning = useLearning();

  if (!learning.data) {
    return learning.isError ? <LoadError onRetry={() => void learning.refetch()} /> : <Loading />;
  }
  const item = learning.data.courses.find((entry) => entry.course.code === code);

  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/learn" label={t('back')} />
      {!item ? (
        <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />
      ) : (
        <>
          <CourseBand
            audience={item.course.audience}
            className="flex flex-col gap-3 rounded-[28px] px-5 py-6 shadow-[0_24px_48px_-30px_rgb(6_40_90/0.8)] sm:px-8 sm:py-8"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="onDark">
                <AudienceText audience={item.course.audience} />
              </Badge>
              <EnrolmentStatusBadge status={item.enrolment.status} />
            </div>
            <h1 className="max-w-2xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {item.course.title}
            </h1>
            <p className="text-sm text-on-dark">
              {t('since', { date: date(item.enrolment.activatedAt ?? item.enrolment.createdAt) })}
            </p>
          </CourseBand>
          <section aria-labelledby="course-classes" className="flex flex-col gap-4">
            <h2 id="course-classes" className="font-display text-xl font-bold text-ink">
              {t('classes')}
            </h2>
            {item.classes.length === 0 ? (
              <p className="text-[15px] text-muted">{t('noClasses')}</p>
            ) : (
              <ul className="divide-y divide-line/70 overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card">
                {item.classes.map((entry) => (
                  <ClassRow key={entry.id} item={entry} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
