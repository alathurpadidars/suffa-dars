'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { countByStatus, recentlyEdited } from '@/lib/admin-classes/list';
import { useAdminClasses } from '@/lib/admin-classes/queries';
import { useRelativeTime } from '@/lib/format';
import { ClassStatusBadge, EditClassLink } from './class-labels';
import { EmptyClasses, LoadErrorPanel, LoadingPanel } from './query-states';

/** Overview: the five most recently edited classes, from the same data as Classes. */
export function RecentClasses() {
  const t = useTranslations('admin.overview');
  const tc = useTranslations('media.classes');
  const since = useRelativeTime();
  const classes = useAdminClasses();
  const items = classes.data;

  let body: ReactNode;
  if (items === undefined) {
    body = classes.isError ? (
      <LoadErrorPanel title={tc('loadError')} onRetry={() => void classes.refetch()} />
    ) : (
      <LoadingPanel label={tc('loading')} />
    );
  } else if (items.length === 0) {
    body = <EmptyClasses />;
  } else {
    const drafts = countByStatus(items).draft;
    body = (
      <>
        <ul className="divide-y divide-line/70 overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card">
          {recentlyEdited(items).map((item) => (
            <li
              key={item.id}
              data-testid="class-entry"
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-6 sm:px-5"
            >
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/classes/${item.id}`}
                  className="font-medium break-words text-ink underline-offset-4 hover:text-brand hover:underline"
                >
                  {item.title}
                </Link>
                <p className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-muted">
                  <span>{item.subject?.title ?? tc('noSubject')}</span>
                  <span>{tc('edited', { when: since(item.updatedAt) })}</span>
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <ClassStatusBadge status={item.status} />
                <EditClassLink classId={item.id} title={item.title} />
              </div>
            </li>
          ))}
        </ul>
        {drafts > 0 ? (
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink">
            <span>{t('drafts', { count: drafts })}</span>
            <Link
              href={{ pathname: '/admin/classes', query: { status: 'draft' } }}
              className="font-medium text-brand underline-offset-4 hover:underline"
            >
              {t('reviewDrafts')}
            </Link>
          </p>
        ) : null}
      </>
    );
  }

  return (
    <section aria-labelledby="recent-classes-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="recent-classes-heading" className="font-display text-lg font-semibold text-ink">
          {t('recentTitle')}
        </h2>
        {items && items.length > 0 ? (
          <Link
            href="/admin/classes"
            className="text-[15px] font-medium text-brand underline-offset-4 hover:underline"
          >
            {t('viewAll')}
          </Link>
        ) : null}
      </div>
      <div className="mt-4">{body}</div>
    </section>
  );
}
