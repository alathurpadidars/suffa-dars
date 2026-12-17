'use client';

import { Notice } from '@suffa/ui';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  DoubtStatusBadge,
  EnrolmentSourceText,
  EnrolmentStatusBadge,
  TrackBadge,
} from '@/components/labels';
import { DetailList, EmptyState, LoadError, Loading, Panel } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useDoubts, usePayments, useStudent } from '@/lib/admin/queries';
import { ApiError } from '@/lib/api/api-error';
import { formatPhone } from '@/lib/countries';
import { useCountryName, useDate, useMoney, useRelativeTime } from '@/lib/format';
import { DataTable, TableHead, tableCell, tableHead } from './filters';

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

export function StudentDetail({ studentId, added }: { studentId: string; added: boolean }) {
  const t = useTranslations('admin.student');
  const tg = useTranslations('common.labels.gender');
  const student = useStudent(studentId);
  const date = useDate();
  const countryName = useCountryName();
  const data = student.data;

  if (!data) {
    const notFound = student.error instanceof ApiError && student.error.status === 404;
    return (
      <div className="flex flex-col gap-6">
        <BackLink href="/admin/students" label={t('back')} />
        {notFound ? (
          <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />
        ) : student.isError ? (
          <LoadError onRetry={() => void student.refetch()} />
        ) : (
          <Loading label={t('loading')} />
        )}
      </div>
    );
  }

  const none = <span className="text-muted">{t('notGiven')}</span>;
  const phone = (value: string | null) =>
    value ? <span dir="ltr">{formatPhone(value)}</span> : none;

  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/admin/students" label={t('back')} />
      {added ? (
        <Notice tone="success" role="status" title={t('added')}>
          {t('addedBody')}
        </Notice>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
          {data.fullName}
        </h1>
        <TrackBadge track={data.track} />
      </div>

      <Panel title={t('details')}>
        <DetailList
          items={[
            { term: t('phone'), value: phone(data.phone) },
            { term: t('whatsapp'), value: phone(data.whatsapp) },
            { term: t('email'), value: data.email ?? none },
            { term: t('country'), value: countryName(data.country) },
            { term: t('gender'), value: tg(data.gender) },
            { term: t('joined'), value: date(data.createdAt) },
          ]}
        />
      </Panel>

      <Panel title={t('enrolments')}>
        {data.enrolments.length === 0 ? (
          <p className="text-[15px] text-muted">{t('noEnrolments')}</p>
        ) : (
          <DataTable>
            <TableHead>
              <th scope="col" className={tableHead}>
                {t('columnCourse')}
              </th>
              <th scope="col" className={tableHead}>
                {t('columnStatus')}
              </th>
              <th scope="col" className={tableHead}>
                {t('columnSource')}
              </th>
              <th scope="col" className={tableHead}>
                {t('columnSince')}
              </th>
            </TableHead>
            <tbody className="divide-y divide-line/70">
              {data.enrolments.map((enrolment) => (
                <tr key={enrolment.id}>
                  <td className={tableCell}>{enrolment.course.title}</td>
                  <td className={tableCell}>
                    <EnrolmentStatusBadge status={enrolment.status} />
                  </td>
                  <td className={tableCell}>
                    <EnrolmentSourceText source={enrolment.source} />
                  </td>
                  <td className={`${tableCell} whitespace-nowrap text-muted`}>
                    {date(enrolment.activatedAt ?? enrolment.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <StudentPayments studentId={data.id} />
        <StudentDoubts studentId={data.id} />
      </div>
    </div>
  );
}

function StudentPayments({ studentId }: { studentId: string }) {
  const t = useTranslations('admin.student');
  const money = useMoney();
  const date = useDate();
  const payments = usePayments();
  const mine = (payments.data ?? []).filter((item) => item.student.id === studentId);

  return (
    <Panel title={t('payments')}>
      {!payments.data ? (
        <Loading />
      ) : mine.length === 0 ? (
        <p className="text-[15px] text-muted">{t('noPayments')}</p>
      ) : (
        <ul className="-my-3 divide-y divide-line/70">
          {mine.map((payment) => (
            <li key={payment.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-ink">{payment.course.title}</p>
                <p className="text-sm text-muted">
                  {payment.receiptNo} · {date(payment.capturedAt)}
                </p>
              </div>
              <span className="font-medium tabular-nums">
                {money(payment.amountMinor, payment.currency)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function StudentDoubts({ studentId }: { studentId: string }) {
  const t = useTranslations('admin.student');
  const since = useRelativeTime();
  const doubts = useDoubts();
  const mine = (doubts.data ?? []).filter((item) => item.askedBy?.id === studentId);

  return (
    <Panel title={t('doubts')}>
      {!doubts.data ? (
        <Loading />
      ) : mine.length === 0 ? (
        <p className="text-[15px] text-muted">{t('noDoubts')}</p>
      ) : (
        <ul className="-my-3 divide-y divide-line/70">
          {mine.map((doubt) => (
            <li key={doubt.id} className="flex flex-col gap-1 py-3">
              <Link
                href={`/admin/doubts/${doubt.id}`}
                className="line-clamp-2 font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
              >
                {doubt.body}
              </Link>
              <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
                <span>{doubt.class.title}</span>
                <span>{since(doubt.createdAt)}</span>
                <DoubtStatusBadge status={doubt.status} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
