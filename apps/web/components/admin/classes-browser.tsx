'use client';

import type { AdminClass } from '@suffa/contracts/media';
import { Button, cn, Input } from '@suffa/ui';
import { Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { Link } from '@/i18n/navigation';
import {
  countByStatus,
  filterClasses,
  parseStatusFilter,
  type StatusFilter,
} from '@/lib/admin-classes/list';
import { useAdminClasses } from '@/lib/admin-classes/queries';
import { useRelativeTime } from '@/lib/format';
import { AccessLabel, ClassStatusBadge, EditClassLink, MediaTypeLabel } from './class-labels';
import { EmptyClasses, LoadErrorPanel, LoadingPanel } from './query-states';

/**
 * Classes: every class with search and a status filter. ?status=draft and ?q= in the
 * address set the starting filter, so Overview can link straight to the drafts.
 */
export function ClassesBrowser() {
  const searchParams = useSearchParams();
  return (
    <ClassesBrowserView
      // A new address (for example the Classes link in the sidebar) starts fresh.
      key={searchParams.toString()}
      initialQuery={searchParams.get('q') ?? ''}
      initialStatus={parseStatusFilter(searchParams.get('status'))}
    />
  );
}

function ClassesBrowserView(props: { initialQuery: string; initialStatus: StatusFilter }) {
  const t = useTranslations('media.classes');
  const searchId = useId();
  const [query, setQuery] = useState(props.initialQuery);
  const [status, setStatus] = useState<StatusFilter>(props.initialStatus);
  const classes = useAdminClasses();
  const items = classes.data;

  if (items === undefined) {
    return (
      <div className="mt-8">
        {classes.isError ? (
          <LoadErrorPanel title={t('loadError')} onRetry={() => void classes.refetch()} />
        ) : (
          <LoadingPanel label={t('loading')} />
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-8">
        <EmptyClasses />
      </div>
    );
  }

  const counts = countByStatus(items);
  const shown = filterClasses(items, { query, status });
  const filters: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: t('list.filterAll') },
    { value: 'draft', label: t('list.filterDraft') },
    { value: 'published', label: t('list.filterPublished') },
  ];

  return (
    <div className="mt-8 flex flex-col gap-5">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="flex w-full flex-col gap-1.5 md:max-w-sm">
          <label htmlFor={searchId} className="text-[15px] font-medium text-ink">
            {t('list.search')}
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <Input
              id={searchId}
              type="search"
              value={query}
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
              className="ps-9"
            />
          </div>
        </div>

        <fieldset className="flex flex-col">
          <legend className="mb-1.5 text-[15px] font-medium text-ink">
            {t('list.statusFilter')}
          </legend>
          <div className="inline-flex self-start rounded-full bg-brand-tint p-1">
            {filters.map((filter) => (
              <label
                key={filter.value}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-muted',
                  'hover:text-brand has-checked:bg-paper has-checked:text-brand has-checked:shadow-card',
                  'has-focus-visible:outline-2 has-focus-visible:outline-brand',
                )}
              >
                <input
                  type="radio"
                  name="class-status-filter"
                  value={filter.value}
                  checked={status === filter.value}
                  onChange={() => setStatus(filter.value)}
                  className="sr-only"
                />
                {filter.label}
                <span className="text-sm font-normal text-muted tabular-nums">
                  {counts[filter.value]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <p aria-live="polite" className="text-sm text-muted">
        {t('list.showing', { shown: shown.length, total: counts.all })}
      </p>

      {shown.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed border-line-strong bg-paper px-5 py-7 sm:px-8">
          <div className="flex flex-col gap-1">
            <p className="font-medium text-ink">{t('list.noMatchesTitle')}</p>
            <p className="text-[15px] text-muted">{t('list.noMatchesBody')}</p>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setQuery('');
              setStatus('all');
            }}
          >
            {t('list.clearFilters')}
          </Button>
        </div>
      ) : (
        <>
          <ClassesTable items={shown} />
          <ClassesStack items={shown} />
        </>
      )}
    </div>
  );
}

function useEditedText() {
  const t = useTranslations('media.classes');
  const since = useRelativeTime();
  return (item: AdminClass) => t('edited', { when: since(item.updatedAt) });
}

function TitleLink({ item }: { item: AdminClass }) {
  return (
    <Link
      href={`/admin/classes/${item.id}`}
      className="font-medium break-words text-ink underline-offset-4 hover:text-brand hover:underline"
    >
      {item.title}
    </Link>
  );
}

function SubjectText({ item }: { item: AdminClass }) {
  const t = useTranslations('media.classes');
  return item.subject ? (
    <span>{item.subject.title}</span>
  ) : (
    <span className="text-muted">{t('noSubject')}</span>
  );
}

function MediaText({ item }: { item: AdminClass }) {
  const t = useTranslations('media.classes');
  return (
    <span className="flex flex-col">
      <MediaTypeLabel mediaType={item.mediaType} />
      {item.mediaRef ? null : <span className="text-sm text-muted">{t('noMedia')}</span>}
    </span>
  );
}

/** Tablets and wider: a table. */
function ClassesTable({ items }: { items: AdminClass[] }) {
  const t = useTranslations('media.classes.list');
  const edited = useEditedText();
  const head = 'px-4 py-3 text-start font-semibold lg:px-5';
  const cell = 'px-4 py-3.5 lg:px-5';

  return (
    <div className="relative hidden overflow-x-auto rounded-[20px] border border-line/70 bg-paper shadow-card md:block">
      <table className="w-full border-collapse text-[15px]">
        <thead className="border-b border-line/70 bg-brand-tint/50 text-[13px] text-muted">
          <tr>
            <th scope="col" className={head}>
              {t('columnTitle')}
            </th>
            <th scope="col" className={head}>
              {t('columnSubject')}
            </th>
            <th scope="col" className={head}>
              {t('columnMedia')}
            </th>
            <th scope="col" className={head}>
              {t('columnAccess')}
            </th>
            <th scope="col" className={head}>
              {t('columnStatus')}
            </th>
            <th scope="col" className={cn(head, 'text-end')}>
              <span className="sr-only">{t('columnActions')}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">
          {items.map((item) => (
            <tr key={item.id} data-testid="class-entry" className="align-top">
              <td className={cn(cell, 'min-w-56')}>
                <TitleLink item={item} />
                <div className="mt-0.5 text-sm text-muted">{edited(item)}</div>
              </td>
              <td className={cell}>
                <SubjectText item={item} />
              </td>
              <td className={cn(cell, 'whitespace-nowrap')}>
                <MediaText item={item} />
              </td>
              <td className={cn(cell, 'whitespace-nowrap')}>
                <AccessLabel accessLevel={item.accessLevel} />
              </td>
              <td className={cn(cell, 'whitespace-nowrap')}>
                <ClassStatusBadge status={item.status} />
              </td>
              <td className={cn(cell, 'text-end')}>
                <EditClassLink classId={item.id} title={item.title} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Phones: one block per class, labels beside values. */
function ClassesStack({ items }: { items: AdminClass[] }) {
  const t = useTranslations('media.classes.list');
  const edited = useEditedText();

  return (
    <ul className="divide-y divide-line/70 overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card md:hidden">
      {items.map((item) => (
        <li key={item.id} data-testid="class-entry" className="flex flex-col gap-3 px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <TitleLink item={item} />
            <ClassStatusBadge status={item.status} />
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[15px]">
            <dt className="text-muted">{t('columnSubject')}</dt>
            <dd>
              <SubjectText item={item} />
            </dd>
            <dt className="text-muted">{t('columnMedia')}</dt>
            <dd>
              <MediaText item={item} />
            </dd>
            <dt className="text-muted">{t('columnAccess')}</dt>
            <dd>
              <AccessLabel accessLevel={item.accessLevel} />
            </dd>
          </dl>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted">{edited(item)}</span>
            <EditClassLink classId={item.id} title={item.title} />
          </div>
        </li>
      ))}
    </ul>
  );
}
