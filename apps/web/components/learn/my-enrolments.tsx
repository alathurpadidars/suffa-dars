'use client';

import type { AccessStatus, Enrolment, Payment } from '@suffa/contracts/admissions';
import { Badge, buttonClasses, Notice } from '@suffa/ui';
import { useNow, useTranslations } from 'next-intl';
import { EnrolmentStatusBadge } from '@/components/labels';
import { DetailList, EmptyState, LoadError, Loading, Panel } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useDate, useMoney } from '@/lib/format';
import { isPaymentWaiting, lessonsOpenOn, receiptsOf } from '@/lib/learn/my-course';
import { isSignedOut, useMyEnrolments, useMyPayments } from '@/lib/learn/queries';

const accessTone = { active: 'success', payment_due: 'warning', ended: 'neutral' } as const;

function AccessBadge({ access }: { access: AccessStatus }) {
  const t = useTranslations('learn.myCourse.access');
  return <Badge tone={accessTone[access]}>{t(access)}</Badge>;
}

/**
 * "My course" (#38): each course the student is in, with the plan, the access dates
 * and the day lessons open, then the receipts. Data from GET /v1/me/enrolments and
 * GET /v1/me/payments (the real API, lib/api/student.ts).
 */
export function MyEnrolments() {
  const t = useTranslations('learn.myCourse');
  const enrolments = useMyEnrolments();
  const payments = useMyPayments();

  const header = (
    <div className="flex flex-col gap-1.5">
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {t('title')}
      </h1>
      <span aria-hidden="true" className="title-rule-light" />
      <p className="text-[15px] text-muted">{t('description')}</p>
    </div>
  );

  let body: React.ReactNode;
  if (isSignedOut(enrolments.error) || isSignedOut(payments.error)) {
    body = (
      <EmptyState
        title={t('signedOutTitle')}
        body={t('signedOutBody')}
        action={
          <Link href="/sign-in" className={buttonClasses({ variant: 'primary' })}>
            {t('signIn')}
          </Link>
        }
      />
    );
  } else if (enrolments.isError || payments.isError) {
    body = (
      <LoadError
        onRetry={() => {
          void enrolments.refetch();
          void payments.refetch();
        }}
      />
    );
  } else if (!enrolments.data || !payments.data) {
    body = <Loading />;
  } else if (enrolments.data.length === 0) {
    body = (
      <EmptyState
        title={t('noCourseTitle')}
        body={t('noCourseBody')}
        action={
          <Link href="/courses" className={buttonClasses({ variant: 'primary' })}>
            {t('browseCourses')}
          </Link>
        }
      />
    );
  } else {
    const list = payments.data;
    body = (
      <>
        {enrolments.data.map((enrolment) => (
          <EnrolmentPanel key={enrolment.id} enrolment={enrolment} payments={list} />
        ))}
        <Receipts payments={list} />
      </>
    );
  }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      {header}
      {body}
    </div>
  );
}

function EnrolmentPanel({ enrolment, payments }: { enrolment: Enrolment; payments: Payment[] }) {
  const t = useTranslations('learn.myCourse');
  const date = useDate();
  const money = useMoney();
  const now = useNow({ updateInterval: 60 * 60 * 1000 });
  const opensOn = lessonsOpenOn(enrolment, now);
  const { plan } = enrolment;

  return (
    <Panel
      title={enrolment.course.title}
      action={<EnrolmentStatusBadge status={enrolment.status} />}
    >
      <div className="flex flex-col gap-5">
        {isPaymentWaiting(enrolment, payments) ? (
          <Notice tone="warning" role="status" title={t('paymentWaitingTitle')}>
            {t('paymentWaitingBody')}
          </Notice>
        ) : null}
        {opensOn ? (
          <Notice tone="success" role="status" title={t('opensTitle', { date: date(opensOn) })}>
            {t('opensBody')}
          </Notice>
        ) : null}
        <DetailList
          items={[
            { term: t('batch'), value: enrolment.batch.code },
            {
              term: t('subjects'),
              value: enrolment.subjects.map((subject) => subject.title).join(', '),
            },
            {
              term: t('plan'),
              value: t('planValue', {
                months: plan.months,
                price: money(plan.priceMinor, plan.currency),
              }),
            },
            { term: t('accessLabel'), value: <AccessBadge access={enrolment.access} /> },
            {
              term: t('accessUntil'),
              value: enrolment.accessUntil ? (
                date(enrolment.accessUntil)
              ) : (
                <span className="text-muted">{t('notPaidYet')}</span>
              ),
            },
            {
              term: t('joined'),
              value: date(enrolment.activatedAt ?? enrolment.createdAt),
            },
          ]}
        />
      </div>
    </Panel>
  );
}

function Receipts({ payments }: { payments: Payment[] }) {
  const t = useTranslations('learn.myCourse');
  const date = useDate();
  const money = useMoney();
  const receipts = receiptsOf(payments);

  return (
    <Panel title={t('receipts')}>
      {receipts.length === 0 ? (
        <p className="text-[15px] text-muted">{t('noReceipts')}</p>
      ) : (
        <ul className="-my-3 divide-y divide-line/70">
          {receipts.map((receipt) => (
            <li key={receipt.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-ink">{receipt.course.title}</p>
                <p className="text-sm text-muted">
                  {t('receiptNo', { number: receipt.receiptNo ?? '' })} ·{' '}
                  {t('paidOn', { date: date(receipt.paidAt ?? receipt.createdAt) })}
                </p>
              </div>
              <span className="flex items-center gap-3">
                <span className="font-medium tabular-nums">
                  {money(receipt.amountMinor, receipt.currency)}
                </span>
                {receipt.status === 'refunded' ? (
                  <Badge tone="neutral">{t('refunded')}</Badge>
                ) : (
                  <Badge tone="success">{t('paid')}</Badge>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
