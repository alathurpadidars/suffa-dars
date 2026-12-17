'use client';

import { cn, Notice } from '@suffa/ui';
import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { PaymentStatusBadge } from '@/components/labels';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useCanSeeWomenTrack, usePayments } from '@/lib/admin/queries';
import { useDate, useMoney } from '@/lib/format';
import { DataTable, SearchField, TableHead, tableCell, tableHead } from './filters';

/**
 * Read-only: a payment exists only when the API has verified Razorpay's webhook
 * (CLAUDE.md rule 5), so this page never creates or edits one.
 */
export function PaymentsBrowser() {
  const t = useTranslations('admin.payments');
  const tm = useTranslations('common.labels.paymentMethod');
  const money = useMoney();
  const date = useDate();
  const payments = usePayments();
  const canSeeWomen = useCanSeeWomenTrack();
  const [query, setQuery] = useState('');
  const items = payments.data;

  if (!items) {
    return payments.isError ? (
      <LoadError title={t('loadError')} onRetry={() => void payments.refetch()} />
    ) : (
      <Loading label={t('loading')} />
    );
  }

  const text = query.trim().toLocaleLowerCase();
  const shown = text
    ? items.filter(
        (item) =>
          item.student.fullName.toLocaleLowerCase().includes(text) ||
          item.receiptNo.toLocaleLowerCase().includes(text),
      )
    : items;
  // Integer paise added up as integers (CLAUDE.md rule 4).
  const capturedMinor = items
    .filter((item) => item.status === 'captured')
    .reduce((sum, item) => sum + item.amountMinor, 0);

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-start gap-2 text-[15px] text-muted">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {t('readOnly')}
      </p>
      {canSeeWomen ? null : <Notice tone="warning" title={t('womenHidden')} />}

      {items.length === 0 ? (
        <EmptyState title={t('emptyTitle')} body={t('emptyBody')} />
      ) : (
        <>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <SearchField label={t('search')} value={query} onChange={setQuery} />
            <div className="surface-sig surface-dark rounded-[20px] px-5 py-3.5 shadow-card">
              <p className="text-sm text-on-dark-muted">{t('received')}</p>
              <p className="font-display text-2xl font-bold text-white tabular-nums">
                {money(capturedMinor)}
              </p>
              <p className="text-sm text-on-dark-muted">{t('count', { count: items.length })}</p>
            </div>
          </div>
          <p aria-live="polite" className="text-sm text-muted">
            {t('showing', { shown: shown.length, total: items.length })}
          </p>
          {shown.length === 0 ? (
            <p className="text-[15px] text-muted">{t('noMatches')}</p>
          ) : (
            <DataTable>
              <TableHead>
                <th scope="col" className={tableHead}>
                  {t('columnReceipt')}
                </th>
                <th scope="col" className={tableHead}>
                  {t('columnStudent')}
                </th>
                <th scope="col" className={tableHead}>
                  {t('columnCourse')}
                </th>
                <th scope="col" className={cn(tableHead, 'text-end')}>
                  {t('columnAmount')}
                </th>
                <th scope="col" className={tableHead}>
                  {t('columnMethod')}
                </th>
                <th scope="col" className={tableHead}>
                  {t('columnStatus')}
                </th>
                <th scope="col" className={tableHead}>
                  {t('columnDate')}
                </th>
              </TableHead>
              <tbody className="divide-y divide-line/70">
                {shown.map((payment) => (
                  <tr key={payment.id} data-testid="payment-entry">
                    <td className={cn(tableCell, 'whitespace-nowrap tabular-nums')}>
                      {payment.receiptNo}
                    </td>
                    <td className={tableCell}>
                      <Link
                        href={`/admin/students/${payment.student.id}`}
                        className="font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
                      >
                        {payment.student.fullName}
                      </Link>
                    </td>
                    <td className={tableCell}>{payment.course.title}</td>
                    <td className={cn(tableCell, 'text-end whitespace-nowrap tabular-nums')}>
                      {money(payment.amountMinor, payment.currency)}
                    </td>
                    <td className={tableCell}>{tm(payment.method)}</td>
                    <td className={tableCell}>
                      <PaymentStatusBadge status={payment.status} />
                    </td>
                    <td className={cn(tableCell, 'whitespace-nowrap text-muted')}>
                      {date(payment.capturedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </>
      )}
    </div>
  );
}
