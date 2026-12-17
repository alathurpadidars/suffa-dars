'use client';

import { buttonClasses, cn } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useMe } from '@/lib/learn/queries';
import { isPreviewAvailable } from '@/lib/preview-access';

const links = [
  { key: 'home', href: '/', exact: true },
  { key: 'courses', href: '/courses', exact: false },
  { key: 'freeClasses', href: '/free-classes', exact: false },
] as const;

export function SiteNav() {
  const t = useTranslations('site.nav');
  const pathname = usePathname();

  return (
    <nav aria-label={t('label')} className="-mx-1 overflow-x-auto px-1 py-0.5">
      <ul className="flex gap-1">
        {links.map(({ key, href, exact }) => {
          const current = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={key} className="shrink-0">
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex min-h-10 items-center rounded-full px-4 text-[15px] font-medium whitespace-nowrap transition-colors',
                  current
                    ? 'bg-brand-tint font-semibold text-brand'
                    : 'text-ink/80 hover:bg-brand-tint/60 hover:text-brand',
                )}
              >
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Sign in and Register, or My learning once signed in. Hidden where sign-in does not exist yet. */
export function AccountLinks() {
  const t = useTranslations('site.nav');
  const me = useMe();
  if (!isPreviewAvailable()) return null;
  // Nothing while checking, so the buttons do not flicker from one to the other.
  if (me.isPending) return <span className="min-h-11 w-40" />;

  if (me.data) {
    return (
      <Link href="/learn" className={buttonClasses({ variant: 'accent' })}>
        {t('myLearning')}
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Link href="/sign-in" className={buttonClasses({ variant: 'secondary' })}>
        {t('signIn')}
      </Link>
      <Link
        href={{ pathname: '/sign-in', query: { mode: 'register' } }}
        className={buttonClasses({ variant: 'accent', className: 'max-sm:hidden' })}
      >
        {t('register')}
      </Link>
    </div>
  );
}
