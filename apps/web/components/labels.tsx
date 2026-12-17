'use client';

import type { Course, CourseAudience } from '@suffa/contracts/catalogue';
import type { Track } from '@suffa/contracts/common';
import type { DoubtStatus } from '@suffa/contracts/doubts';
import type { AccessLevel, MediaType } from '@suffa/contracts/media';
import type { PaymentStatus } from '@suffa/contracts/payments';
import type { EnrolmentSource, EnrolmentStatus } from '@suffa/contracts/students';
import { Badge } from '@suffa/ui';
import { AudioLines, Video } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { cheapestPlan, formatMoney } from '@/lib/plans';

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

export function AccessBadge({ accessLevel }: { accessLevel: AccessLevel }) {
  const t = useTranslations('common.labels.access');
  return <Badge tone={accessLevel === 'free' ? 'accent' : 'brand'}>{t(accessLevel)}</Badge>;
}

/**
 * "Free", "Fee to be announced" or "From ₹500": the cheapest of the course's plans, from
 * integer paise. Uses plans, never the deprecated feeMinor.
 */
export function FeeText({ course }: { course: Pick<Course, 'isFree' | 'plans'> }) {
  const t = useTranslations('common.labels.fee');
  const locale = useLocale();
  if (course.isFree) return <span>{t('free')}</span>;
  const cheapest = cheapestPlan(course.plans);
  if (cheapest === null) return <span>{t('toBeAnnounced')}</span>;
  return (
    <span>
      {t('from', { amount: formatMoney(cheapest.priceMinor, cheapest.currency, locale) })}
    </span>
  );
}

export function AudienceText({ audience }: { audience: CourseAudience }) {
  const t = useTranslations('common.labels.audience');
  return <span>{t(audience)}</span>;
}
