'use client';

import { useTranslations } from 'next-intl';
import { EnrolmentStatusBadge, PaymentStatusBadge, TrackBadge } from '@/components/labels';
import { DetailList, Loading, Panel } from '@/components/states';
import { formatPhone } from '@/lib/countries';
import { useCountryName, useDate, useMoney } from '@/lib/format';
import { useLearning, useMe, useReceipts } from '@/lib/learn/queries';

export function MyProfile() {
  const t = useTranslations('learn.profile');
  const me = useMe();
  const learning = useLearning();
  const receipts = useReceipts();
  const countryName = useCountryName();
  const money = useMoney();
  const date = useDate();
  const data = me.data;
  if (!data) return <Loading />;

  const none = <span className="text-muted">{t('notGiven')}</span>;
  const phone = (value: string | null) =>
    value ? <span dir="ltr">{formatPhone(value)}</span> : none;

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('title')}
        </h1>
        <span aria-hidden="true" className="title-rule-light" />
        <p className="text-[15px] text-muted">{t('description')}</p>
      </div>

      <Panel title={t('details')}>
        <DetailList
          items={[
            { term: t('fullName'), value: data.fullName },
            { term: t('track'), value: <TrackBadge track={data.track} /> },
            { term: t('phone'), value: phone(data.phone) },
            { term: t('whatsapp'), value: phone(data.whatsapp) },
            { term: t('email'), value: data.email ?? none },
            { term: t('country'), value: countryName(data.country) },
          ]}
        />
        <p className="mt-5 text-sm text-muted">{t('changeHint')}</p>
      </Panel>

      <Panel title={t('courses')}>
        {!learning.data ? (
          <Loading />
        ) : learning.data.courses.length === 0 ? (
          <p className="text-[15px] text-muted">{t('noCourses')}</p>
        ) : (
          <ul className="-my-3 divide-y divide-line/70">
            {learning.data.courses.map((item) => (
              <li
                key={item.course.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span className="font-medium text-ink">{item.course.title}</span>
                <EnrolmentStatusBadge status={item.enrolment.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={t('receipts')}>
        {!receipts.data ? (
          <Loading />
        ) : receipts.data.length === 0 ? (
          <p className="text-[15px] text-muted">{t('noReceipts')}</p>
        ) : (
          <ul className="-my-3 divide-y divide-line/70">
            {receipts.data.map((receipt) => (
              <li
                key={receipt.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium text-ink">{receipt.course.title}</p>
                  <p className="text-sm text-muted">
                    {t('receiptNo', { number: receipt.receiptNo })} ·{' '}
                    {t('paidOn', { date: date(receipt.capturedAt) })}
                  </p>
                </div>
                <span className="flex items-center gap-3">
                  <span className="font-medium tabular-nums">
                    {money(receipt.amountMinor, receipt.currency)}
                  </span>
                  <PaymentStatusBadge status={receipt.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
