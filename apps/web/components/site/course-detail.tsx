'use client';

import type { Course } from '@suffa/contracts/catalogue';
import { trackOf } from '@suffa/contracts/common';
import { LearnerProblemCode } from '@suffa/contracts/learner';
import type { Enrolment } from '@suffa/contracts/students';
import { Badge, Button, buttonClasses, Notice } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SubjectCover } from '@/components/brand/subject-cover';
import { AudienceText, FeeText } from '@/components/labels';
import { DetailList, EmptyState, LoadError, Loading } from '@/components/states';
import { Link, usePathname } from '@/i18n/navigation';
import { ApiError, toApiError } from '@/lib/api/api-error';
import { apiMode } from '@/lib/api/mode';
import { useDate } from '@/lib/format';
import { useApply, useLearning, useMe } from '@/lib/learn/queries';
import { isPreviewAvailable } from '@/lib/preview-access';
import { useCourse } from '@/lib/site/queries';
import { BackOnDark } from './back-link';
import { PageIntro } from './page-intro';

export function CourseDetail({ code }: { code: string }) {
  const t = useTranslations('site.course');
  const date = useDate();
  const course = useCourse(code);
  const data = course.data;

  if (!data) {
    const notFound = course.error instanceof ApiError && course.error.status === 404;
    return (
      <>
        <PageIntro title={notFound ? t('notFoundTitle') : '…'}>
          <BackOnDark href="/courses" label={t('back')} />
        </PageIntro>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          {notFound ? (
            <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />
          ) : course.isError ? (
            <LoadError onRetry={() => void course.refetch()} />
          ) : (
            <Loading label={t('loading')} />
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <PageIntro title={data.title}>
        <BackOnDark href="/courses" label={t('back')} />
        <div className="flex flex-wrap gap-2">
          <Badge tone="onDark">
            <AudienceText audience={data.audience} />
          </Badge>
          {data.isFree ? (
            <Badge tone="accent">
              <FeeText course={data} />
            </Badge>
          ) : null}
        </div>
      </PageIntro>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex flex-col gap-8">
          {/* TODO(academic): the summary is written by the academic team. */}
          <p className="max-w-3xl text-[17px] leading-relaxed text-ink">{data.summary}</p>
          <DetailList
            items={[
              { term: t('audience'), value: <AudienceText audience={data.audience} /> },
              { term: t('fee'), value: <FeeText course={data} /> },
              { term: t('starts'), value: data.startsOn ? date(data.startsOn) : t('notDecided') },
              { term: t('duration'), value: data.durationText ?? t('notDecided') },
            ]}
          />
          {data.subjects.length > 0 ? (
            <section aria-labelledby="subjects-heading" className="flex flex-col gap-4">
              <h2 id="subjects-heading" className="font-display text-xl font-bold text-ink">
                {t('subjectsTitle')}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {data.subjects.map((subject) => (
                  <li
                    key={subject.id}
                    className="flex items-center gap-3 rounded-2xl border border-line/70 bg-paper p-2.5 pe-4 shadow-card"
                  >
                    <SubjectCover
                      code={subject.code}
                      sizes="56px"
                      className="size-14 shrink-0 rounded-xl"
                    />
                    <span className="font-semibold text-ink">{subject.title}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        <ApplyPanel course={data} />
      </div>
    </>
  );
}

type Outcome =
  | { kind: 'joined' | 'applied'; enrolment: Enrolment }
  | { kind: 'already' | 'wrongTrack' | 'failed' };

/**
 * Apply for (or join, if free) a course. No payment happens here: payment needs the
 * payments module and Razorpay (docs/09), so a paid course waits as "pending payment".
 */
function ApplyPanel({ course }: { course: Course }) {
  const t = useTranslations('site.course');
  const pathname = usePathname();
  const me = useMe();
  const learning = useLearning(Boolean(me.data));
  const apply = useApply();
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const existing = learning.data?.courses.find((item) => item.course.id === course.id);
  const wrongTrack =
    me.data && course.audience !== 'all' && course.audience !== trackOf(me.data.gender);

  async function submit() {
    if (apply.isPending) return;
    try {
      const enrolment = await apply.mutateAsync(course.id);
      setOutcome({ kind: enrolment.status === 'active' ? 'joined' : 'applied', enrolment });
    } catch (error) {
      const code = toApiError(error).code;
      setOutcome({
        kind:
          code === LearnerProblemCode.alreadyEnrolled
            ? 'already'
            : code === LearnerProblemCode.wrongTrack
              ? 'wrongTrack'
              : 'failed',
      });
    }
  }

  let body: React.ReactNode;
  if (!isPreviewAvailable()) {
    body = <p className="text-[15px] text-muted">{t('admissionsSoon')}</p>;
  } else if (apiMode() === 'http' && !course.isFree) {
    // The real API: choose the subjects and a plan, then pay (#37).
    body = (
      <Link href={`/learn/apply/${course.code}`} className={buttonClasses({ variant: 'accent' })}>
        {t('apply')}
      </Link>
    );
  } else if (me.isPending) {
    body = <Loading />;
  } else if (!me.data) {
    body = (
      <div className="flex flex-col gap-3">
        <Link
          href={{ pathname: '/sign-in', query: { next: pathname } }}
          className={buttonClasses({ variant: 'accent' })}
        >
          {t('signInToApply')}
        </Link>
        <p className="text-sm text-muted">{t('signInHint')}</p>
      </div>
    );
  } else if (outcome?.kind === 'joined' || outcome?.kind === 'applied' || existing) {
    // Just applied (outcome), or was already in the course before this visit (existing).
    const pending =
      outcome?.kind === 'applied' || (!outcome && existing?.enrolment.status === 'pending_payment');
    const title = pending
      ? t('appliedTitle')
      : outcome?.kind === 'joined'
        ? t('joinedTitle')
        : t('alreadyTitle');
    body = (
      <Notice tone={pending ? 'warning' : 'success'} role="status" title={title}>
        <p>{pending ? t('appliedBody') : t('joinedBody')}</p>
        <Link
          href="/learn"
          className="mt-2 inline-block font-semibold text-brand underline-offset-4 hover:underline"
        >
          {t('openLearning')}
        </Link>
      </Notice>
    );
  } else if (wrongTrack || outcome?.kind === 'wrongTrack') {
    body = (
      <Notice tone="warning" title={t('wrongTrackTitle')}>
        {t('wrongTrackBody')}
      </Notice>
    );
  } else {
    body = (
      <div className="flex flex-col gap-3">
        {outcome?.kind === 'failed' || outcome?.kind === 'already' ? (
          <Notice
            tone="danger"
            role="alert"
            title={outcome.kind === 'already' ? t('alreadyTitle') : t('failedTitle')}
          >
            {outcome.kind === 'failed' ? t('failedBody') : null}
          </Notice>
        ) : null}
        <Button
          variant="accent"
          onClick={() => void submit()}
          aria-disabled={apply.isPending || undefined}
        >
          {apply.isPending ? t('applying') : course.isFree ? t('applyFree') : t('apply')}
        </Button>
      </div>
    );
  }

  return (
    <aside
      aria-labelledby="apply-heading"
      className="flex flex-col gap-4 rounded-[20px] border border-line/70 bg-paper p-5 shadow-card lg:sticky lg:top-28"
    >
      <h2 id="apply-heading" className="font-display text-lg font-semibold text-ink">
        {t('applyTitle')}
      </h2>
      <p className="font-display text-2xl font-bold text-brand">
        <FeeText course={course} />
      </p>
      {body}
    </aside>
  );
}
