import { Button, Notice } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { AddClassLink } from './class-labels';

export function LoadingPanel({ label }: { label: string }) {
  return (
    <p className="rounded-[20px] border border-line/70 bg-paper shadow-card px-5 py-6 text-[15px] text-muted">
      {label}
    </p>
  );
}

export function LoadErrorPanel({ title, onRetry }: { title: string; onRetry: () => void }) {
  const t = useTranslations('media.classes');
  return (
    <Notice tone="danger" role="alert" title={title}>
      <Button variant="secondary" size="sm" className="mt-2" onClick={onRetry}>
        {t('retry')}
      </Button>
    </Notice>
  );
}

/** Shown when there are no classes at all: says what to do first. */
export function EmptyClasses() {
  const t = useTranslations('media.classes.empty');
  return (
    <div className="flex flex-col items-start gap-5 rounded-xl border border-dashed border-line-strong bg-paper px-5 py-8 sm:px-8">
      <div className="flex flex-col gap-1.5">
        <p className="font-display text-lg font-semibold text-ink">{t('title')}</p>
        <p className="max-w-prose text-[15px] text-muted">{t('body')}</p>
      </div>
      <AddClassLink />
    </div>
  );
}
