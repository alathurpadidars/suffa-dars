'use client';

import type { Course } from '@suffa/contracts/catalogue';
import { trackOf } from '@suffa/contracts/common';
import { LearnerProblemCode } from '@suffa/contracts/learner';
import type { Enrolment } from '@suffa/contracts/students';
import { Button, buttonClasses, Notice } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FeeText } from '@/components/labels';
import { Loading } from '@/components/states';
import { Link, usePathname } from '@/i18n/navigation';
import { toApiError } from '@/lib/api/api-error';
import { useApply, useLearning, useMe } from '@/lib/learn/queries';
import { isPreviewAvailable } from '@/lib/preview-access';

type Outcome =
  | { kind: 'joined' | 'applied'; enrolment: Enrolment }
  | { kind: 'already' | 'wrongTrack' | 'failed' };

/**
 * Apply for (or join, if free) a course. No payment happens here: payment needs the
 * payments module and Razorpay (docs/09), so a paid course waits as "pending payment".
 * In production it only says that admissions open soon (lib/preview-access.ts). Shown on
 * a free course's page (components/free-course/free-course-page.tsx).
 */
export function ApplyPanel({ course }: { course: Course }) {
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
    // A free course has no admissions: joining it needs only sign-in (#27, #36).
    body = (
      <p className="text-[15px] text-muted">
        {course.isFree ? t('freeSoon') : t('admissionsSoon')}
      </p>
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
          {course.isFree ? t('signInToJoin') : t('signInToApply')}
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
