'use client';

import type { PublicClass } from '@suffa/contracts/catalogue';
import { AudioLines, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { SubjectCover } from '@/components/brand/subject-cover';
import { AccessBadge, MediaTypeText } from '@/components/labels';
import { EmptyState, LoadError, Loading } from '@/components/states';
import { Link } from '@/i18n/navigation';
import { useDate } from '@/lib/format';
import { useFreeClasses } from '@/lib/site/queries';

// The free classes (/free-classes). The course list is a Server Component now:
// components/site/course-catalogue.tsx.

/** A free class as a cover card: the subject's picture, a play mark, then the title. */
export function ClassCard({ item, href }: { item: PublicClass; href: string }) {
  const t = useTranslations('site.freeClasses');
  const date = useDate();
  const Icon = item.mediaType === 'audio' ? AudioLines : Play;
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-[20px] border border-line/70 bg-paper shadow-card transition-transform hover:-translate-y-0.5">
      <SubjectCover code={item.subject.code} className="aspect-[16/10]" shade>
        <span className="absolute start-3 top-3">
          <AccessBadge accessLevel={item.accessLevel} />
        </span>
        <span
          aria-hidden="true"
          className="absolute end-3 bottom-3 flex size-11 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur transition-transform group-hover:scale-105"
        >
          <Icon className="size-5 fill-current" />
        </span>
        <span className="absolute start-3 bottom-3 max-w-[70%] truncate text-[13px] font-semibold text-white">
          {item.subject.title}
        </span>
      </SubjectCover>
      <div className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-4">
        <h3 className="leading-snug font-semibold text-ink">
          {/* The whole card is the link; the title names it. */}
          <Link href={href} className="after:absolute after:inset-0 hover:text-brand">
            {item.title}
          </Link>
        </h3>
        <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <MediaTypeText mediaType={item.mediaType} />
          <span>{t('published', { date: date(item.publishedAt) })}</span>
        </p>
      </div>
    </li>
  );
}

export function FreeClassList({ limit }: { limit?: number }) {
  const t = useTranslations('site.freeClasses');
  const classes = useFreeClasses();
  if (!classes.data) {
    return classes.isError ? (
      <LoadError title={t('loadError')} onRetry={() => void classes.refetch()} />
    ) : (
      <Loading label={t('loading')} />
    );
  }
  if (classes.data.length === 0) return <EmptyState title={t('empty')} />;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {classes.data.slice(0, limit).map((item) => (
        <ClassCard key={item.id} item={item} href={`/classes/${item.id}`} />
      ))}
    </ul>
  );
}
