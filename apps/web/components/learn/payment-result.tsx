'use client';

import { AdmissionsProblemCode } from '@suffa/contracts/admissions';
import { buttonClasses, Notice } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { DetailList, EmptyState, LoadError, Loading, Panel } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { useDate, useMoney } from '@/lib/format';
import { isSignedOut, useMyPayment } from '@/lib/learn/queries';
import { PAYMENT_POLL_FOR_MS, paymentOutcome } from '@/lib/payments/apply';

const tones = {
  paid: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'warning',
} as const;

/**
 * The payment result (#37): paid, pending or failed, always as the API says.
 * While pending it asks again every few seconds (Razorpay's webhook decides),
 * and tells the student not to pay again.
 */
export function PaymentResult({ paymentId }: { paymentId: string }) {
  const t = useTranslations('learn.payment');
  const money = useMoney();
  const date = useDate();
  const [polling, setPolling] = useState(true);
  const payment = useMyPayment(paymentId, polling);

  useEffect(() => {
    const timer = setTimeout(() => setPolling(false), PAYMENT_POLL_FOR_MS);
    return () => clearTimeout(timer);
  }, []);

  let body: React.ReactNode;
  if (isSignedOut(payment.error)) {
    body = (
      <EmptyState
        title={t('signedOutTitle')}
        action={
          <Link href="/sign-in" className={buttonClasses({ variant: 'primary' })}>
            {t('signIn')}
          </Link>
        }
      />
    );
  } else if (
    payment.error instanceof ApiError &&
    payment.error.code === AdmissionsProblemCode.paymentNotFound
  ) {
    body = <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />;
  } else if (payment.isError) {
    body = <LoadError onRetry={() => void payment.refetch()} />;
  } else if (!payment.data) {
    body = <Loading />;
  } else {
    const data = payment.data;
    const outcome = paymentOutcome(data);
    body = (
      <>
        <Notice
          tone={tones[outcome]}
          role="status"
          aria-live="polite"
          title={t(`${outcome}.title`)}
        >
          <p>{outcome === 'pending' && !polling ? t('pending.slowBody') : t(`${outcome}.body`)}</p>
          {outcome === 'failed' ? (
            <Link
              href={`/learn/apply/${data.course.code}`}
              className="mt-2 inline-block font-semibold text-brand underline-offset-4 hover:underline"
            >
              {t('tryAgain')}
            </Link>
          ) : null}
        </Notice>
        <Panel title={t('detailsTitle')}>
          <DetailList
            items={[
              { term: t('course'), value: data.course.title },
              { term: t('plan'), value: t('months', { count: data.plan.months }) },
              { term: t('amount'), value: money(data.amountMinor, data.currency) },
              { term: t('started'), value: date(data.createdAt) },
              ...(data.receiptNo
                ? [{ term: t('receiptNo'), value: <span dir="ltr">{data.receiptNo}</span> }]
                : []),
            ]}
          />
        </Panel>
        <Link href="/learn/my-course" className={buttonClasses({ variant: 'primary' })}>
          {t('openMyCourse')}
        </Link>
      </>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('title')}
        </h1>
        <span aria-hidden="true" className="title-rule-light" />
      </div>
      {body}
    </div>
  );
}
