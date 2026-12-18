import { pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { wrap } from '@/components/home/parts';
import { boxClass, sectionClass } from '@/components/programme/programme-sections';
import { PageHero } from '@/components/site/page-hero';
import { Link } from '@/i18n/navigation';

// A course code the catalogue API does not know (404 COURSE_NOT_FOUND). It keeps the
// page hero, so the header looks the same on every /courses/{code} address
// (startsWithHero in lib/site/navigation.ts). At least one screen tall, so the footer
// stays below the fold. Sent with HTTP status 404 (see page.tsx in this folder).
export default function CourseNotFound() {
  const t = useTranslations('site.course');
  const nav = useTranslations('site.nav');
  return (
    <div className="theme-auto min-h-dvh bg-paper-alt text-ink">
      <PageHero title={t('notFoundTitle')} crumbs={[{ label: nav('courses'), href: '/courses' }]} />
      <div className={sectionClass}>
        <div className={wrap}>
          <div className={`${boxClass} max-w-[640px]`}>
            <p className="text-[17px]">{t('notFoundBody')}</p>
            <Link href="/courses" className={pillClasses({ variant: 'solid', className: 'mt-5' })}>
              {t('back')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
