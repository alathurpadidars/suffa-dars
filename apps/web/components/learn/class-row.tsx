'use client';

import type { StudentDoubt } from '@suffa/contracts/doubts';
import type { LearnerClass } from '@suffa/contracts/learner';
import { buttonClasses, cn } from '@suffa/ui';
import { AudioLines, GraduationCap, Lock, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { SubjectCover } from '@/components/brand/subject-cover';
import { AccessBadge, DoubtStatusBadge, MediaTypeText } from '@/components/labels';
import { Link } from '@/i18n/navigation';
import { useRelativeTime } from '@/lib/format';

function classIcon(item: LearnerClass) {
  return !item.canWatch ? Lock : item.mediaType === 'audio' ? AudioLines : Play;
}

/** One class in a list: open it if the student may watch it, otherwise show it locked. */
export function ClassRow({ item }: { item: LearnerClass }) {
  const t = useTranslations('learn.classItem');
  const Icon = classIcon(item);
  return (
    <li className="flex items-center gap-3.5 px-3 py-3 sm:gap-4 sm:px-4">
      <SubjectCover
        code={item.subject.code}
        sizes="56px"
        dim={!item.canWatch}
        className="size-14 shrink-0 rounded-2xl"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-navy/35 text-white"
        >
          <Icon className={cn('size-5', item.canWatch && 'fill-current')} />
        </span>
      </SubjectCover>
      <div className="min-w-0 flex-1">
        <p className={cn('font-semibold', item.canWatch ? 'text-ink' : 'text-muted')}>
          {item.title}
        </p>
        <p className="flex flex-wrap gap-x-3 text-[13px] text-muted">
          <span>{item.subject.title}</span>
          <MediaTypeText mediaType={item.mediaType} />
        </p>
      </div>
      {item.canWatch ? (
        <Link
          href={`/learn/classes/${item.id}`}
          aria-label={t('watchLabel', { title: item.title })}
          className={buttonClasses({ size: 'sm', variant: 'accent' })}
        >
          {t('watch')}
        </Link>
      ) : (
        <span className="rounded-full bg-paper-alt px-2.5 py-1 text-[13px] font-medium text-muted">
          {t('locked')}
        </span>
      )}
    </li>
  );
}

/** A class as a cover card (V12 "free courses" row), for the learning home. */
export function ClassCoverCard({ item }: { item: LearnerClass }) {
  const t = useTranslations('learn.classItem');
  const Icon = classIcon(item);
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card">
      <SubjectCover code={item.subject.code} className="aspect-[4/3]" shade dim={!item.canWatch}>
        <span className="absolute start-2.5 top-2.5">
          <AccessBadge accessLevel={item.accessLevel} />
        </span>
        <span
          aria-hidden="true"
          className="absolute end-2.5 bottom-2.5 flex size-10 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur transition-transform group-hover:scale-105"
        >
          <Icon className={cn('size-4', item.canWatch && 'fill-current')} />
        </span>
      </SubjectCover>
      <div className="flex flex-1 flex-col gap-1 px-3.5 pt-3 pb-3.5">
        <p className="text-[13px] font-medium text-accent-ink">{item.subject.title}</p>
        <h3 className="text-[15px] leading-snug font-semibold text-ink">
          {item.canWatch ? (
            <Link
              href={`/learn/classes/${item.id}`}
              aria-label={t('watchLabel', { title: item.title })}
              className="after:absolute after:inset-0 hover:text-brand"
            >
              {item.title}
            </Link>
          ) : (
            item.title
          )}
        </h3>
        {item.canWatch ? null : <p className="text-[13px] text-muted">{t('locked')}</p>}
      </div>
    </li>
  );
}

/** A doubt with its answer, as the student sees it: a short chat with the ustad. */
export function DoubtCard({ doubt, showClass }: { doubt: StudentDoubt; showClass?: boolean }) {
  const t = useTranslations('learn.doubts');
  const since = useRelativeTime();
  return (
    <li
      data-testid="my-doubt"
      className="flex flex-col gap-3 rounded-[20px] border border-line/70 bg-paper p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
          {showClass ? (
            <span className="text-sm font-semibold text-ink">{doubt.class.title}</span>
          ) : null}
          <span>{t('asked', { when: since(doubt.createdAt) })}</span>
          {doubt.isAnonymous ? <span>{t('anonymous')}</span> : null}
        </p>
        <DoubtStatusBadge status={doubt.status} />
      </div>
      <div className="flex justify-end">
        <p className="max-w-[88%] rounded-[20px] rounded-ee-md bg-linear-to-br from-brand to-brand-strong px-4 py-2.5 text-[15px] whitespace-pre-line text-white">
          {doubt.body}
        </p>
      </div>
      {doubt.answer ? (
        <div className="flex items-end gap-2">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink"
          >
            <GraduationCap className="size-4" />
          </span>
          <div className="max-w-[88%] rounded-[20px] rounded-es-md border border-accent/30 bg-accent-soft px-4 py-3">
            <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink">
              {doubt.answer.body}
            </p>
            <p className="mt-1.5 text-[13px] text-muted">
              {t('answerBy', {
                name: doubt.answer.answeredBy,
                when: since(doubt.answer.answeredAt),
              })}
            </p>
          </div>
        </div>
      ) : (
        <p className="flex items-center gap-2 text-[13px] text-muted">
          <span aria-hidden="true" className="live-dot" />
          {t('waiting')}
        </p>
      )}
      {showClass ? (
        <Link
          href={`/learn/classes/${doubt.class.id}`}
          className="self-start text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          {t('openClass')}
        </Link>
      ) : null}
    </li>
  );
}
