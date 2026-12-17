'use client';

import { cn } from '@suffa/ui';
import {
  Clapperboard,
  GraduationCap,
  IndianRupee,
  type LucideIcon,
  MessageCircleQuestion,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { DoubtStatusBadge, TrackBadge } from '@/components/labels';
import { LoadError, Loading, Panel } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useDoubts, useOverview, usePayments } from '@/lib/admin/queries';
import { useDate, useMoney, useRelativeTime } from '@/lib/format';

// Each count has its own tinted tile, as on the V12 app's home.
const statTiles = {
  blue: 'bg-brand-tint text-brand',
  green: 'bg-accent-soft text-accent-ink',
  violet: 'bg-violet-soft text-violet',
  teal: 'bg-teal-soft text-teal',
  amber: 'bg-warning-soft text-warning',
} as const;

function StatCard(props: {
  label: string;
  value: number;
  detail: ReactNode;
  href: string;
  Icon: LucideIcon;
  tone: keyof typeof statTiles;
}) {
  const { label, value, detail, href, Icon } = props;
  return (
    <li>
      <Link
        href={href}
        className="group flex h-full flex-col gap-2 rounded-[20px] border border-line/70 bg-paper px-5 py-4 shadow-card transition-transform hover:-translate-y-0.5 hover:border-brand-light"
      >
        <span className="flex items-center justify-between gap-3 text-[15px] font-medium text-ink">
          {label}
          <span
            className={cn(
              'flex size-10 items-center justify-center rounded-xl',
              statTiles[props.tone],
            )}
          >
            <Icon aria-hidden="true" className="size-[1.125rem]" />
          </span>
        </span>
        <span className="font-display text-3xl font-bold text-ink tabular-nums">{value}</span>
        <span className="text-sm text-muted">{detail}</span>
      </Link>
    </li>
  );
}

/** Counts for the staff member's permissions: women's-track numbers only when allowed. */
export function OverviewStats() {
  const t = useTranslations('admin.overview.stats');
  const overview = useOverview();
  const data = overview.data;

  if (!data) {
    return overview.isError ? <LoadError onRetry={() => void overview.refetch()} /> : <Loading />;
  }

  return (
    <section aria-label={t('label')}>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <StatCard
          label={t('students')}
          value={data.students.total}
          detail={
            data.students.women === null
              ? t('studentsMenOnly', { men: data.students.men })
              : t('studentsSplit', { men: data.students.men, women: data.students.women })
          }
          href="/admin/students"
          Icon={Users}
          tone="blue"
        />
        <StatCard
          label={t('enrolments')}
          value={data.enrolments.active}
          detail={t('pendingPayment', { count: data.enrolments.pendingPayment })}
          href="/admin/students"
          Icon={GraduationCap}
          tone="green"
        />
        <StatCard
          label={t('payments')}
          value={data.payments.captured}
          detail={t('paymentsHint')}
          href="/admin/payments"
          Icon={IndianRupee}
          tone="teal"
        />
        <StatCard
          label={t('openDoubts')}
          value={data.doubts.open}
          detail={t('openDoubtsHint')}
          href="/admin/doubts"
          Icon={MessageCircleQuestion}
          tone="amber"
        />
        <StatCard
          label={t('classes')}
          value={data.classes.published}
          detail={t('drafts', { count: data.classes.draft })}
          href="/admin/classes"
          Icon={Clapperboard}
          tone="violet"
        />
      </ul>
    </section>
  );
}

const linkClasses = 'text-sm font-medium text-brand underline-offset-4 hover:underline';

export function OpenDoubtsPanel() {
  const t = useTranslations('admin.overview');
  const td = useTranslations('admin.doubts');
  const since = useRelativeTime();
  const doubts = useDoubts();
  const open = (doubts.data ?? []).filter((item) => item.status === 'open').slice(0, 5);

  return (
    <Panel
      title={t('openDoubts')}
      action={
        <Link href="/admin/doubts" className={linkClasses}>
          {t('allDoubts')}
        </Link>
      }
    >
      {!doubts.data ? (
        doubts.isError ? (
          <LoadError onRetry={() => void doubts.refetch()} />
        ) : (
          <Loading />
        )
      ) : open.length === 0 ? (
        <p className="text-[15px] text-muted">{t('noOpenDoubts')}</p>
      ) : (
        <ul className="-my-3 divide-y divide-line/70">
          {open.map((doubt) => (
            <li key={doubt.id} className="flex flex-col gap-1 py-3">
              <Link
                href={`/admin/doubts/${doubt.id}`}
                className="line-clamp-2 font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
              >
                {doubt.body}
              </Link>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <span>{td('onClass', { title: doubt.class.title })}</span>
                <span>{since(doubt.createdAt)}</span>
                {doubt.track === 'women' ? <TrackBadge track="women" /> : null}
                <DoubtStatusBadge status={doubt.status} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function RecentPaymentsPanel() {
  const t = useTranslations('admin.overview');
  const money = useMoney();
  const date = useDate();
  const payments = usePayments();
  const recent = (payments.data ?? []).slice(0, 5);

  return (
    <Panel
      title={t('recentPayments')}
      action={
        <Link href="/admin/payments" className={linkClasses}>
          {t('allPayments')}
        </Link>
      }
    >
      {!payments.data ? (
        payments.isError ? (
          <LoadError onRetry={() => void payments.refetch()} />
        ) : (
          <Loading />
        )
      ) : recent.length === 0 ? (
        <p className="text-[15px] text-muted">{t('noPayments')}</p>
      ) : (
        <ul className="-my-3 divide-y divide-line/70">
          {recent.map((payment) => (
            <li key={payment.id} className="flex items-start justify-between gap-4 py-3">
              <div className="min-w-0">
                <Link
                  href={`/admin/students/${payment.student.id}`}
                  className="font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
                >
                  {payment.student.fullName}
                </Link>
                <p className="text-sm text-muted">
                  {payment.course.title} · {date(payment.capturedAt)}
                </p>
              </div>
              <span className="shrink-0 font-medium text-ink tabular-nums">
                {money(payment.amountMinor, payment.currency)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
