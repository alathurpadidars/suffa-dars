'use client';

import type { AccessStatus } from '@suffa/contracts/admissions';
import type { Course, CourseAudience } from '@suffa/contracts/catalogue';
import type { Track } from '@suffa/contracts/common';
import type { DoubtStatus } from '@suffa/contracts/doubts';
import type { AccessLevel, MediaType } from '@suffa/contracts/media';
import type { PaymentStatus } from '@suffa/contracts/payments';
import type { EnrolmentSource, EnrolmentStatus } from '@suffa/contracts/students';
import { Badge } from '@suffa/ui';
import { AudioLines, Video } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMoney } from '@/lib/format';

// Labels shared by the website, the student area and admin. Always words, never
// colour alone (docs/11 section 8).

export function TrackBadge({ track }: { track: Track }) {
  const t = useTranslations('common.labels.track');
  return <Badge tone={track === 'women' ? 'women' : 'brand'}>{t(track)}</Badge>;
}

const enrolmentTone = {
  active: 'success',
  pending_payment: 'warning',
  completed: 'brand',
  dropped: 'neutral',
  suspended: 'danger',
} as const;

export function EnrolmentStatusBadge({ status }: { status: EnrolmentStatus }) {
  const t = useTranslations('common.labels.enrolmentStatus');
  return <Badge tone={enrolmentTone[status]}>{t(status)}</Badge>;
}

export function DoubtStatusBadge({ status }: { status: DoubtStatus }) {
  const t = useTranslations('common.labels.doubtStatus');
  return <Badge tone={status === 'open' ? 'accent' : 'success'}>{t(status)}</Badge>;
}

export function MediaTypeText({ mediaType }: { mediaType: MediaType }) {
  const t = useTranslations('common.labels.mediaType');
  const Icon = mediaType === 'audio' ? AudioLines : Video;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {t(mediaType)}
    </span>
  );
}

export function EnrolmentSourceText({ source }: { source: EnrolmentSource }) {
  const t = useTranslations('common.labels.enrolmentSource');
  return <span>{t(source)}</span>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const t = useTranslations('common.labels.paymentStatus');
  return <Badge tone={status === 'captured' ? 'success' : 'neutral'}>{t(status)}</Badge>;
}

const accessTone = { active: 'success', payment_due: 'warning', ended: 'neutral' } as const;

export function AccessBadge(props: { accessLevel: AccessLevel } | { access: AccessStatus }) {
  const level = useTranslations('common.labels.access');
  const status = useTranslations('learn.myCourse.access');
  if ('access' in props)
    return <Badge tone={accessTone[props.access]}>{status(props.access)}</Badge>;
  return (
    <Badge tone={props.accessLevel === 'free' ? 'accent' : 'brand'}>
      {level(props.accessLevel)}
    </Badge>
  );
}

/**
 * "Free", "Fee to be announced", or the shortest plan on sale ("From ₹500 for
 * 3 months"), from integer paise. Plans come shortest first (D-04).
 */
export function FeeText({ course }: { course: Pick<Course, 'isFree' | 'plans'> }) {
  const t = useTranslations('common.labels.fee');
  const money = useMoney();
  if (course.isFree) return <span>{t('free')}</span>;
  const first = course.plans[0];
  if (!first) return <span>{t('toBeAnnounced')}</span>;
  return (
    <span>
      {t('from', { amount: money(first.priceMinor, first.currency), months: first.months })}
    </span>
  );
}

export function AudienceText({ audience }: { audience: CourseAudience }) {
  const t = useTranslations('common.labels.audience');
  return <span>{t(audience)}</span>;
}
