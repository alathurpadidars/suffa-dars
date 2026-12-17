'use client';

import type { DoubtStatus } from '@suffa/contracts/doubts';
import { buttonClasses, Notice } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { DoubtStatusBadge, TrackBadge } from '@/components/labels';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useCanSeeWomenTrack, useDoubts } from '@/lib/admin/queries';
import { useRelativeTime } from '@/lib/format';
import { SegmentedFilter } from './filters';

type Filter = DoubtStatus | 'all';

export function DoubtsBrowser() {
  const t = useTranslations('admin.doubts');
  const since = useRelativeTime();
  const doubts = useDoubts();
  const canSeeWomen = useCanSeeWomenTrack();
  // Waiting doubts first: that is the work to do.
  const [filter, setFilter] = useState<Filter>('open');
  const items = doubts.data;

  if (!items) {
    return doubts.isError ? (
      <LoadError title={t('loadError')} onRetry={() => void doubts.refetch()} />
    ) : (
      <Loading label={t('loading')} />
    );
  }

  const count = (status: DoubtStatus) => items.filter((item) => item.status === status).length;
  const shown = filter === 'all' ? items : items.filter((item) => item.status === filter);
  const empty = { open: t('emptyOpen'), answered: t('emptyAnswered'), all: t('emptyAll') }[filter];

  return (
    <div className="flex flex-col gap-5">
      {canSeeWomen ? null : <Notice tone="warning" title={t('womenHidden')} />}
      <SegmentedFilter<Filter>
        legend={t('filterLabel')}
        name="doubt-status"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'open', label: t('open'), count: count('open') },
          { value: 'answered', label: t('answered'), count: count('answered') },
          { value: 'all', label: t('all'), count: items.length },
        ]}
      />
      {shown.length === 0 ? (
        <EmptyState title={empty} />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((doubt) => (
            <li
              key={doubt.id}
              data-testid="doubt-entry"
              className="flex flex-col gap-3 rounded-[20px] border border-line/70 bg-paper shadow-card px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 flex-col gap-1.5">
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                  <span className="font-medium text-ink">
                    {doubt.askedBy?.fullName ?? t('anonymous')}
                  </span>
                  <TrackBadge track={doubt.track} />
                  <span>{t('askedWhen', { when: since(doubt.createdAt) })}</span>
                </p>
                <p className="line-clamp-3 text-[15px] whitespace-pre-line text-ink">
                  {doubt.body}
                </p>
                <p className="text-sm text-muted">
                  {t('onClass', { title: doubt.class.title })}
                  {doubt.subject ? ` · ${doubt.subject.title}` : null}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                <DoubtStatusBadge status={doubt.status} />
                <Link
                  href={`/admin/doubts/${doubt.id}`}
                  aria-label={
                    doubt.status === 'open'
                      ? t('answerLabel', { title: doubt.class.title })
                      : t('viewLabel', { title: doubt.class.title })
                  }
                  className={buttonClasses({
                    variant: doubt.status === 'open' ? 'primary' : 'secondary',
                    size: 'sm',
                  })}
                >
                  {doubt.status === 'open' ? t('answer') : t('view')}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
