'use client';

import { pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { PageHero } from '@/components/site/page-hero';
import { Link } from '@/i18n/navigation';

// A website page that failed while it was being shown: a bug, or a page the server could
// not render. Catalogue failures are not errors here: each page shows its own "could not
// load" state for them (lib/api/site.server.ts). Inside the (public) layout, so the header
// and footer stay. The page hero as on every website page, with two ways on: try again,
// or go home. The error's text is never shown: in production Next.js passes only a
// generic message and an id, which the server log matches.
export default function SiteError({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations('site.error');
  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={t('title')} lead={t('body')}>
        <div className="mt-[30px] flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className={pillClasses({ variant: 'white' })}
          >
            {t('retry')}
          </button>
          <Link href="/" className={pillClasses({ variant: 'glass' })}>
            {t('home')}
          </Link>
        </div>
      </PageHero>
    </div>
  );
}
