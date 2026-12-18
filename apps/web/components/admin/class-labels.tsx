import type { AccessLevel, ClassStatus, MediaType } from '@suffa/contracts/media';
import { Badge, buttonClasses, pillClasses } from '@suffa/ui';
import { AudioLines, Plus, Video } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

/** Draft or Published, as a word with a shape: a ring for draft, a filled dot for published. */
export function ClassStatusBadge({ status }: { status: ClassStatus }) {
  const t = useTranslations('media.classes.status');
  return status === 'published' ? (
    <Badge
      tone="success"
      icon={<span aria-hidden="true" className="size-2 rounded-full bg-success" />}
    >
      {t('published')}
    </Badge>
  ) : (
    <Badge
      tone="neutral"
      icon={<span aria-hidden="true" className="size-2 rounded-full border-[1.5px] border-muted" />}
    >
      {t('draft')}
    </Badge>
  );
}

export function MediaTypeLabel({ mediaType }: { mediaType: MediaType }) {
  const t = useTranslations('media.classes.mediaType');
  const Icon = mediaType === 'video' ? Video : AudioLines;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden="true" className="size-4 shrink-0 text-muted" />
      {t(mediaType)}
    </span>
  );
}

export function AccessLabel({ accessLevel }: { accessLevel: AccessLevel | null }) {
  const t = useTranslations('media.classes.access');
  if (!accessLevel) return <span className="text-muted">{t('notSet')}</span>;
  return <span>{t(accessLevel)}</span>;
}

/** `onBand`: on the blue band of PageHeader, as a white pill. */
export function AddClassLink({ onBand = false }: { onBand?: boolean }) {
  const t = useTranslations('media.classes');
  return (
    <Link
      href="/admin/classes/new"
      className={onBand ? pillClasses({ variant: 'white', size: 'sm' }) : buttonClasses()}
    >
      <Plus aria-hidden="true" className="size-[1.125rem]" />
      {t('addClass')}
    </Link>
  );
}

/** "Edit" for one class, named "Edit <title>" for screen readers. */
export function EditClassLink({ classId, title }: { classId: string; title: string }) {
  const t = useTranslations('media.classes');
  return (
    <Link
      href={`/admin/classes/${classId}`}
      aria-label={t('editLabel', { title })}
      className={buttonClasses({ variant: 'secondary', size: 'sm' })}
    >
      {t('edit')}
    </Link>
  );
}
