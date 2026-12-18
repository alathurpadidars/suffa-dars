'use client';

import type { AdminStudent } from '@suffa/contracts/students';
import { Button, buttonClasses, cn, Notice, pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { EnrolmentStatusBadge, TrackBadge } from '@/components/labels';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useCanSeeWomenTrack, useStudents } from '@/lib/admin/queries';
import {
  filterStudents,
  noStudentFilters,
  type StudentCourseFilter,
  type StudentFilters,
} from '@/lib/admin/students';
import { formatPhone } from '@/lib/countries';
import { useCountryName, useDate } from '@/lib/format';
import {
  DataTable,
  SearchField,
  SegmentedFilter,
  TableHead,
  tableCell,
  tableHead,
} from './filters';

/** `onBand`: on the blue band of PageHeader, as a white pill. */
export function AddStudentLink({ onBand = false }: { onBand?: boolean }) {
  const t = useTranslations('admin.students');
  return (
    <Link
      href="/admin/students/new"
      className={onBand ? pillClasses({ variant: 'white', size: 'sm' }) : buttonClasses()}
    >
      {t('add')}
    </Link>
  );
}

export function StudentsBrowser() {
  const t = useTranslations('admin.students');
  const students = useStudents();
  const canSeeWomen = useCanSeeWomenTrack();
  const [filters, setFilters] = useState<StudentFilters>(noStudentFilters);
  const items = students.data;

  if (!items) {
    return students.isError ? (
      <LoadError title={t('loadError')} onRetry={() => void students.refetch()} />
    ) : (
      <Loading label={t('loading')} />
    );
  }

  const hiddenNotice = canSeeWomen ? null : <Notice tone="warning" title={t('womenHidden')} />;

  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        {hiddenNotice}
        <EmptyState title={t('emptyTitle')} body={t('emptyBody')} action={<AddStudentLink />} />
      </div>
    );
  }

  const shown = filterStudents(items, filters);
  const set = (change: Partial<StudentFilters>) => setFilters({ ...filters, ...change });

  return (
    <div className="flex flex-col gap-5">
      {hiddenNotice}
      <div className="flex flex-col gap-5 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <SearchField
          label={t('search')}
          value={filters.query}
          onChange={(query) => set({ query })}
        />
        <div className="flex flex-wrap gap-5">
          {canSeeWomen ? (
            <SegmentedFilter
              legend={t('trackFilter')}
              name="student-track"
              value={filters.track}
              onChange={(track) => set({ track })}
              options={[
                { value: 'all', label: t('all') },
                { value: 'men', label: t('men') },
                { value: 'women', label: t('women') },
              ]}
            />
          ) : null}
          <SegmentedFilter<StudentCourseFilter>
            legend={t('statusFilter')}
            name="student-course"
            value={filters.course}
            onChange={(course) => set({ course })}
            options={[
              { value: 'all', label: t('all') },
              { value: 'active', label: t('active') },
              { value: 'pending', label: t('pending') },
              { value: 'none', label: t('noCourse') },
            ]}
          />
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-muted">
        {t('showing', { shown: shown.length, total: items.length })}
      </p>

      {shown.length === 0 ? (
        <EmptyState
          title={t('noMatchesTitle')}
          body={t('noMatchesBody')}
          action={
            <Button variant="secondary" onClick={() => setFilters(noStudentFilters)}>
              {t('clearFilters')}
            </Button>
          }
        />
      ) : (
        <StudentsTable items={shown} />
      )}
    </div>
  );
}

function StudentsTable({ items }: { items: AdminStudent[] }) {
  const t = useTranslations('admin.students');
  const date = useDate();
  const countryName = useCountryName();

  return (
    <DataTable>
      <TableHead>
        <th scope="col" className={tableHead}>
          {t('columnName')}
        </th>
        <th scope="col" className={tableHead}>
          {t('columnTrack')}
        </th>
        <th scope="col" className={tableHead}>
          {t('columnPhone')}
        </th>
        <th scope="col" className={tableHead}>
          {t('columnCourses')}
        </th>
        <th scope="col" className={tableHead}>
          {t('columnJoined')}
        </th>
      </TableHead>
      <tbody className="divide-y divide-line/70">
        {items.map((student) => (
          <tr key={student.id} data-testid="student-entry" className="align-top">
            <td className={cn(tableCell, 'min-w-52')}>
              <Link
                href={`/admin/students/${student.id}`}
                className="font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
              >
                {student.fullName}
              </Link>
              <div className="mt-0.5 text-sm text-muted">{countryName(student.country)}</div>
            </td>
            <td className={cn(tableCell, 'whitespace-nowrap')}>
              <TrackBadge track={student.track} />
            </td>
            <td className={cn(tableCell, 'whitespace-nowrap tabular-nums')}>
              <span dir="ltr">{formatPhone(student.phone) ?? student.email}</span>
            </td>
            <td className={tableCell}>
              {student.enrolments.length === 0 ? (
                <span className="text-muted">{t('noCourseYet')}</span>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {student.enrolments.map((enrolment) => (
                    <li key={enrolment.id} className="flex flex-wrap items-center gap-2">
                      <span>{enrolment.course.title}</span>
                      <EnrolmentStatusBadge status={enrolment.status} />
                    </li>
                  ))}
                </ul>
              )}
            </td>
            <td className={cn(tableCell, 'whitespace-nowrap text-muted')}>
              {date(student.createdAt)}
            </td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}
