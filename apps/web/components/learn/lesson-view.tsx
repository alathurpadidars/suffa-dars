'use client';

import { AskDoubtRequest, DOUBT_MAX } from '@suffa/contracts/doubts';
import { Button, buttonClasses, describedBy, Field, Notice, Textarea } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { BackLink } from '@/components/back-link';
import { AccessBadge, MediaTypeText } from '@/components/labels';
import { MediaPlayer } from '@/components/media-player';
import { EmptyState, LoadError, Loading, Panel } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { check } from '@/lib/form-errors';
import { useDate } from '@/lib/format';
import { useAskDoubt, useLesson, useMyDoubts } from '@/lib/learn/queries';
import { DoubtCard } from './class-row';

export function LessonView({ classId }: { classId: string }) {
  const t = useTranslations('learn.lesson');
  const date = useDate();
  const lesson = useLesson(classId);
  const data = lesson.data;

  if (!data) {
    const status = lesson.error instanceof ApiError ? lesson.error.status : null;
    return (
      <div className="flex flex-col gap-6">
        <BackLink href="/learn" label={t('back')} />
        {status === 403 ? (
          <EmptyState
            title={t('lockedTitle')}
            body={t('lockedBody')}
            action={
              <Link href="/courses" className={buttonClasses({ variant: 'accent' })}>
                {t('seeCourses')}
              </Link>
            }
          />
        ) : status === 404 ? (
          <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />
        ) : lesson.isError ? (
          <LoadError onRetry={() => void lesson.refetch()} />
        ) : (
          <Loading label={t('loading')} />
        )}
      </div>
    );
  }

  const item = data.class;
  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/learn" label={t('back')} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex flex-col gap-5">
          {/* TODO(media): play data.playback.url (a signed Cloudflare Stream URL) when the API sends one. */}
          <MediaPlayer mediaType={item.mediaType} message={t('playerSoon')} />
          <div className="flex flex-col gap-2">
            <p className="self-start rounded-full bg-accent-soft px-2.5 py-1 text-[13px] font-semibold text-accent-ink">
              {item.subject.title}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              {item.title}
            </h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              <AccessBadge accessLevel={item.accessLevel} />
              <MediaTypeText mediaType={item.mediaType} />
              <span>{t('published', { date: date(item.publishedAt) })}</span>
            </p>
          </div>
          <ClassDoubts classId={item.id} />
        </div>
        <AskDoubtForm classId={item.id} />
      </div>
    </div>
  );
}

function ClassDoubts({ classId }: { classId: string }) {
  const t = useTranslations('learn.lesson');
  const doubts = useMyDoubts();
  const mine = (doubts.data ?? []).filter((doubt) => doubt.class.id === classId);
  return (
    <section aria-labelledby="class-doubts" className="flex flex-col gap-4">
      <h2 id="class-doubts" className="font-display text-xl font-bold text-ink">
        {t('doubtsTitle')}
      </h2>
      {!doubts.data ? (
        <Loading />
      ) : mine.length === 0 ? (
        <p className="text-[15px] text-muted">{t('doubtsEmpty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {mine.map((doubt) => (
            <DoubtCard key={doubt.id} doubt={doubt} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** Ask a doubt about this class (docs/14 P1). Only the asatid answer; nothing is generated. */
function AskDoubtForm({ classId }: { classId: string }) {
  const t = useTranslations('learn.ask');
  const ask = useAskDoubt(classId);
  const [body, setBody] = useState('');
  const [isAnonymous, setAnonymous] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<'sent' | 'failed' | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (ask.isPending) return;
    setResult(null);
    const checked = check(AskDoubtRequest, { body, isAnonymous });
    if (!checked.ok) {
      setError(checked.errors.body === 'too_long' ? t('tooLong') : t('required'));
      document.getElementById('ask-body')?.focus();
      return;
    }
    setError(null);
    try {
      await ask.mutateAsync(checked.data);
      setBody('');
      setAnonymous(false);
      setResult('sent');
    } catch {
      setResult('failed');
    }
  }

  return (
    <Panel title={t('title')} className="lg:sticky lg:top-24">
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {result === 'sent' ? (
          <Notice tone="success" role="status" title={t('sentTitle')}>
            {t('sentBody')}
          </Notice>
        ) : null}
        {result === 'failed' ? (
          <Notice tone="danger" role="alert" title={t('failedTitle')}>
            {t('failedBody')}
          </Notice>
        ) : null}
        <Field
          id="ask-body"
          label={t('label')}
          hint={t('hint', { max: DOUBT_MAX })}
          error={error ?? undefined}
        >
          <Textarea
            id="ask-body"
            value={body}
            rows={5}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy('ask-body', { hint: true, error })}
            onChange={(event) => setBody(event.target.value)}
          />
        </Field>
        <div className="flex items-start gap-2">
          <input
            id="ask-anonymous"
            type="checkbox"
            checked={isAnonymous}
            onChange={(event) => setAnonymous(event.target.checked)}
            aria-describedby="ask-anonymous-hint"
            className="mt-1 size-4 accent-brand"
          />
          <div className="flex flex-col">
            <label htmlFor="ask-anonymous" className="text-[15px] text-ink">
              {t('anonymous')}
            </label>
            <p id="ask-anonymous-hint" className="text-sm text-muted">
              {t('anonymousHint')}
            </p>
          </div>
        </div>
        <Button type="submit" aria-disabled={ask.isPending || undefined}>
          {ask.isPending ? t('sending') : t('submit')}
        </Button>
      </form>
    </Panel>
  );
}
