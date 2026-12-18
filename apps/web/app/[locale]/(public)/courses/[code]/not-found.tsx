import { useTranslations } from 'next-intl';
import { NotFoundHero } from '@/components/site/not-found-hero';

// A course code the catalogue API does not know (404 COURSE_NOT_FOUND): the prototype's
// "not found" hero, with the way back to the course list. The header looks the same as on
// every /courses/{code} address (startsWithHero in lib/site/navigation.ts). Sent with HTTP
// status 404 (see page.tsx in this folder).
export default function CourseNotFound() {
  const t = useTranslations('site.course');
  const nav = useTranslations('site.nav');
  return (
    <NotFoundHero
      title={t('notFoundTitle')}
      lead={t('notFoundBody')}
      crumbs={[{ label: nav('courses'), href: '/courses' }]}
      action={{ label: t('back'), href: '/courses' }}
    />
  );
}
