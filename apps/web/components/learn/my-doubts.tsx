'use client';

import { useTranslations } from 'next-intl';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { useMyDoubts } from '@/lib/learn/queries';
import { DoubtCard } from './class-row';

export function MyDoubts() {
  const t = useTranslations('learn.doubts');
  const doubts = useMyDoubts();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t('title')}
        </h1>
        <span aria-hidden="true" className="title-rule-light" />
        <p className="text-[15px] text-muted">{t('description')}</p>
      </div>
      {!doubts.data ? (
        doubts.isError ? (
          <LoadError title={t('loadError')} onRetry={() => void doubts.refetch()} />
        ) : (
          <Loading label={t('loading')} />
        )
      ) : doubts.data.length === 0 ? (
        <EmptyState title={t('empty')} />
      ) : (
        <ul className="flex max-w-3xl flex-col gap-4">
          {doubts.data.map((doubt) => (
            <DoubtCard key={doubt.id} doubt={doubt} showClass />
          ))}
        </ul>
      )}
    </div>
  );
}
