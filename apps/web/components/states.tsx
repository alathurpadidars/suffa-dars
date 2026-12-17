'use client';

import { Button, Notice } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

// Loading, error and empty states shared by every area (docs/11 section 7).

export function Loading({ label }: { label?: string }) {
  const t = useTranslations('common.states');
  return (
    <p
      role="status"
      className="flex items-center gap-3 rounded-[20px] border border-line/70 bg-paper px-5 py-6 text-[15px] text-muted shadow-card before:size-4 before:shrink-0 before:animate-spin before:rounded-full before:border-2 before:border-brand-light before:border-t-brand motion-reduce:before:animate-none"
    >
      {label ?? t('loading')}
    </p>
  );
}

export function LoadError({ title, onRetry }: { title?: string; onRetry: () => void }) {
  const t = useTranslations('common.states');
  return (
    <Notice tone="danger" role="alert" title={title ?? t('loadError')}>
      <Button variant="secondary" size="sm" className="mt-2" onClick={onRetry}>
        {t('retry')}
      </Button>
    </Notice>
  );
}

export function EmptyState(props: { title: ReactNode; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[20px] border border-dashed border-line-strong bg-paper/70 px-5 py-8 sm:px-8">
      <div className="flex flex-col gap-1.5">
        <p className="font-display text-lg font-semibold text-ink">{props.title}</p>
        {props.body ? <p className="max-w-prose text-[15px] text-muted">{props.body}</p> : null}
      </div>
      {props.action}
    </div>
  );
}

/** A white panel with an optional heading row, used for page sections. */
export function Panel(props: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = props.headingLevel ?? 'h2';
  return (
    <section
      className={`rounded-[20px] border border-line/70 bg-paper px-5 py-5 shadow-card sm:px-6 ${props.className ?? ''}`}
    >
      {props.title || props.action ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {props.title ? (
            <Heading className="font-display text-lg font-semibold text-ink">{props.title}</Heading>
          ) : (
            <span />
          )}
          {props.action}
        </div>
      ) : null}
      {props.children}
    </section>
  );
}

/** A term and its value, for detail pages. */
export function DetailList({ items }: { items: { term: ReactNode; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list that never reorders
        <div key={index} className="flex flex-col gap-0.5">
          <dt className="text-[13px] font-medium text-muted">{item.term}</dt>
          <dd className="text-[15px] font-medium text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
