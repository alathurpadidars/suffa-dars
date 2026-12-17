'use client';

import { buttonClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { AccessBadge, MediaTypeText } from '@/components/labels';
import { MediaPlayer } from '@/components/media-player';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { useDate } from '@/lib/format';
import { useMe } from '@/lib/learn/queries';
import { isPreviewAvailable } from '@/lib/preview-access';
import { usePublicClass } from '@/lib/site/queries';
import { BackOnDark } from './back-link';
import { PageIntro } from './page-intro';

/** A published class as visitors see it: what it is, and how to watch it. */
export function PublicClassDetail({ classId }: { classId: string }) {
  const t = useTranslations('site.class');
  const tf = useTranslations('site.freeClasses');
  const date = useDate();
  const item = usePublicClass(classId);
  const me = useMe();
  const data = item.data;

  if (!data) {
    const notFound = item.error instanceof ApiError && item.error.status === 404;
    return (
      <>
        <PageIntro title={notFound ? t('notFoundTitle') : '…'}>
          <BackOnDark href="/free-classes" label={t('back')} />
        </PageIntro>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          {notFound ? (
            <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />
          ) : item.isError ? (
            <LoadError onRetry={() => void item.refetch()} />
          ) : (
            <Loading label={t('loading')} />
          )}
        </div>
      </>
    );
  }

  const lessonHref = `/learn/classes/${data.id}`;
  let message: string;
  let action: React.ReactNode = null;
  if (!isPreviewAvailable()) {
    message = t('soonMessage');
  } else if (me.data) {
    message = t('watchMessage');
    action = (
      <Link href={lessonHref} className={buttonClasses({ variant: 'accent' })}>
        {t('watch')}
      </Link>
    );
  } else if (data.accessLevel === 'free') {
    message = t('signInMessage');
    action = me.isPending ? null : (
      <Link
        href={{ pathname: '/sign-in', query: { next: lessonHref } }}
        className={buttonClasses({ variant: 'accent' })}
      >
        {t('signInToWatch')}
      </Link>
    );
  } else {
    message = t('enrolledMessage');
  }

  return (
    <>
      <PageIntro title={data.title}>
        <BackOnDark href="/free-classes" label={t('back')} />
      </PageIntro>
      <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        <MediaPlayer
          mediaType={data.mediaType}
          locked={!me.data}
          message={message}
          action={action}
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-muted">
          <AccessBadge accessLevel={data.accessLevel} />
          <span>
            {t('subject')}: <span className="font-medium text-ink">{data.subject.title}</span>
          </span>
          <MediaTypeText mediaType={data.mediaType} />
          <span>{tf('published', { date: date(data.publishedAt) })}</span>
        </div>
      </div>
    </>
  );
}
