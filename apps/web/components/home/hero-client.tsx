'use client';

import { pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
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

/**
 * Days from today (the visitor's own calendar) to the first class day, given by the
 * catalogue API as a Gregorian date ("2027-02-08").
 */
export function Countdown({ startsOn }: { startsOn: string }) {
  const t = useTranslations('site.home.hero');
  // Worked out after loading, so the page can be built ahead and never shows a stale count.
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const [year = 0, month = 1, day = 1] = startsOn.split('-').map(Number);
    const start = new Date(year, month - 1, day);
    setDays(Math.round((start.getTime() - today.getTime()) / 86_400_000));
  }, [startsOn]);
  const begun = days !== null && days <= 0;

  return (
    <div className="flex flex-col">
      <b className="font-display text-[30px] leading-none font-bold text-[#7ef0c8]">
        {days === null ? '—' : begun ? t('begun') : days}
      </b>
      <small className="mt-1.5 text-sm text-[#bcd2fa]">
        {begun ? t('begunNote') : t('daysLeft', { count: days ?? 0 })}
      </small>
    </div>
  );
}
