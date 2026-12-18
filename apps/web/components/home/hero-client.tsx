'use client';

import { pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useMe } from '@/lib/learn/queries';
import { Icon } from './icons';

/** Start free / See the course, or Go to my classes once signed in. */
export function HeroActions() {
  const t = useTranslations('site.home.hero');
  const me = useMe();
  const signedIn = Boolean(me.data);
  return (
    <div className="mt-[30px] flex flex-wrap gap-3">
      <Link href={signedIn ? '/learn' : '/#free'} className={pillClasses({ variant: 'white' })}>
        {signedIn ? t('myClasses') : t('startFree')}
        <Icon name="arrow" strokeWidth={2} className="rtl:-scale-x-100" />
      </Link>
      <Link href={signedIn ? '/courses' : '/#course'} className={pillClasses({ variant: 'glass' })}>
        {signedIn ? t('allCourses') : t('seeCourse')}
      </Link>
    </div>
  );
}
