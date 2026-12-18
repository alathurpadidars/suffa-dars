'use client';

import { AdminPermission } from '@suffa/contracts/admin';
import { type AdminDoubt, ANSWER_MAX, AnswerDoubtRequest } from '@suffa/contracts/doubts';
import { Button, describedBy, Field, Notice, Textarea } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { BackLink } from '@/components/back-link';
import { DoubtStatusBadge, TrackBadge } from '@/components/labels';
import { DetailList, EmptyState, LoadError, Loading, Panel } from '@/components/states';
import { useAnswerDoubt, useCan, useDoubt } from '@/lib/admin/queries';
import { ApiError } from '@/lib/api/api-error';
import { check } from '@/lib/form-errors';
import { useDate, useRelativeTime } from '@/lib/format';

export function DoubtDetail({ doubtId }: { doubtId: string }) {
  const t = useTranslations('admin.doubt');
  const td = useTranslations('admin.doubts');
  const doubt = useDoubt(doubtId);
  const date = useDate();
  const data = doubt.data;

  if (!data) {
    const notFound = doubt.error instanceof ApiError && doubt.error.status === 404;
    return (
      <div className="flex flex-col gap-6">
        <BackLink href="/admin/doubts" label={t('back')} />
        {notFound ? (
          <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />
        ) : doubt.isError ? (
          <LoadError onRetry={() => void doubt.refetch()} />
        ) : (
          <Loading label={t('loading')} />
        )}
      </div>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <BackLink href="/admin/doubts" label={t('back')} />
      <Panel title={t('question')} action={<DoubtStatusBadge status={data.status} />}>
        <blockquote className="mb-5 rounded-[20px] rounded-ss-md bg-brand-tint px-4 py-3 text-[17px] leading-relaxed whitespace-pre-line text-ink">
          {data.body}
        </blockquote>
        <DetailList
          items={[
            {
              term: t('askedBy'),
              value: (
                <span className="flex flex-wrap items-center gap-2">
                  {data.askedBy?.fullName ?? td('anonymous')}
                  <TrackBadge track={data.track} />
                </span>
              ),
            },
            { term: t('asked'), value: date(data.createdAt) },
            { term: t('class'), value: data.class.title },
            { term: t('subject'), value: data.subject?.title ?? '—' },
          ]}
        />
      </Panel>
      <AnswerPanel doubt={data} />
    </div>
  );
}

function AnswerPanel({ doubt }: { doubt: AdminDoubt }) {
  const t = useTranslations('admin.doubt');
  const since = useRelativeTime();
  const canAnswer = useCan(AdminPermission.doubtAnswer);
  const answer = useAnswerDoubt(doubt.id);
  const [editing, setEditing] = useState(doubt.answer === null);
  const [body, setBody] = useState(doubt.answer?.body ?? '');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<'sent' | 'failed' | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (answer.isPending) return;
    setResult(null);
    const checked = check(AnswerDoubtRequest, { body });
    if (!checked.ok) {
      setError(checked.errors.body === 'too_long' ? t('tooLong') : t('required'));
      document.getElementById('doubt-answer')?.focus();
      return;
    }
    setError(null);
    try {
      await answer.mutateAsync(checked.data);
      setResult('sent');
      setEditing(false);
    } catch {
      setResult('failed');
    }
  }

  return (
    <Panel title={t('answerTitle')}>
      <div className="flex flex-col gap-4">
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

        {doubt.answer && !editing ? (
          <div className="flex flex-col gap-3">
            <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink">
              {doubt.answer.body}
            </p>
            <p className="text-sm text-muted">
              {t('answeredBy', {
                name: doubt.answer.answeredBy,
                when: since(doubt.answer.answeredAt),
              })}
            </p>
            {canAnswer ? (
              <Button
                variant="secondary"
                size="sm"
                className="self-start"
                onClick={() => {
                  setBody(doubt.answer?.body ?? '');
                  setResult(null);
                  setEditing(true);
                }}
              >
                {t('change')}
              </Button>
            ) : null}
          </div>
        ) : !canAnswer ? (
          <p className="text-[15px] text-muted">{t('noPermission')}</p>
        ) : (
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <Field
              id="doubt-answer"
              label={t('answerLabel')}
              hint={t('answerHint', { max: ANSWER_MAX })}
              error={error ?? undefined}
            >
              <Textarea
                id="doubt-answer"
                value={body}
                rows={8}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy('doubt-answer', { hint: true, error })}
                onChange={(event) => setBody(event.target.value)}
              />
            </Field>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" aria-disabled={answer.isPending || undefined}>
                {answer.isPending ? t('sending') : doubt.answer ? t('update') : t('send')}
              </Button>
              {doubt.answer ? (
                <Button variant="secondary" onClick={() => setEditing(false)}>
                  {t('cancel')}
                </Button>
              ) : null}
            </div>
          </form>
        )}
      </div>
    </Panel>
  );
}
