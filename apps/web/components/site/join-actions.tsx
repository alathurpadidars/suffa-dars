'use client';

import { buttonClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useMe } from '@/lib/learn/queries';
import { isPreviewAvailable } from '@/lib/preview-access';

/** Register / sign in, or My learning when signed in. "Opens soon" where sign-in does not exist yet. */
export function JoinActions() {
  const t = useTranslations('site.home.join');
  const tn = useTranslations('site.nav');
  const me = useMe();

  if (!isPreviewAvailable()) return <p className="text-[15px] text-on-dark">{t('soon')}</p>;
  if (me.data) {
    return (
      <Link href="/learn" className={buttonClasses({ variant: 'light', size: 'lg' })}>
        {tn('myLearning')}
      </Link>
    );
  }
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href={{ pathname: '/sign-in', query: { mode: 'register' } }}
        className={buttonClasses({ variant: 'light', size: 'lg' })}
      >
        {t('register')}
      </Link>
      <Link href="/sign-in" className={buttonClasses({ variant: 'outlineLight', size: 'lg' })}>
        {t('signIn')}
      </Link>
    </div>
  );
}
