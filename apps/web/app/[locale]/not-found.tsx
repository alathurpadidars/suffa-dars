import { useTranslations } from 'next-intl';
import { NotFoundHero } from '@/components/site/not-found-hero';
import { PublicSite } from '@/components/site/site-shell';

// "Page not found" for any unknown address under a locale ([...rest]/page.tsx), and for
// the pages whose layout calls notFound() (admin, learn and sign-in when the preview is
// off), whose own layouts are not used then. Sent with HTTP status 404 and "noindex" by
// Next.js. It wears the public website's frame, with its hero under the see-through header.
export default function NotFound() {
  const t = useTranslations('common.notFound');
  return (
    <PublicSite hero>
      <NotFoundHero
        title={t('title')}
        lead={t('body')}
        crumbs={[{ label: t('crumb') }]}
        action={{ label: t('home'), href: '/' }}
      />
    </PublicSite>
  );
}
