'use client';

import { Button, cn } from '@suffa/ui';
import { BookOpen, GraduationCap, House, MessageCircleQuestion, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect } from 'react';
import { LoadError, Loading } from '@/components/states';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { isSignedOut, useMe, useSignOut } from '@/lib/learn/queries';

const links = [
  { key: 'learning', href: '/learn', exact: true, Icon: House },
  { key: 'myCourse', href: '/learn/my-course', exact: false, Icon: BookOpen },
  { key: 'doubts', href: '/learn/doubts', exact: false, Icon: MessageCircleQuestion },
  { key: 'profile', href: '/learn/profile', exact: false, Icon: UserRound },
  { key: 'courses', href: '/courses', exact: false, Icon: GraduationCap },
] as const;

function useCurrent() {
  const pathname = usePathname();
  return (href: string, exact: boolean) =>
    exact
      ? pathname === href ||
        pathname.startsWith('/learn/courses') ||
        pathname.startsWith('/learn/classes')
      : pathname.startsWith(href);
}

/** The student area's links as pills, for the top bar on wide screens. */
export function LearnNav() {
  const t = useTranslations('learn.nav');
  const isCurrent = useCurrent();
  return (
    <nav aria-label={t('label')}>
      <ul className="flex gap-1">
        {links.map(({ key, href, exact }) => {
          const current = isCurrent(href, exact);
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

/** The same links as the V12 app's floating tab bar, on phones only. */
export function LearnTabBar() {
  const t = useTranslations('learn.nav');
  const isCurrent = useCurrent();
  const me = useMe();
  if (!me.data) return null;
  return (
    <nav
      aria-label={t('label')}
      className="fixed inset-x-3 bottom-3 z-30 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 gap-1 rounded-[26px] border border-white/60 bg-paper/90 p-1.5 shadow-[0_18px_40px_-18px_var(--suffa-nav-shadow)] backdrop-blur-md">
        {links.map(({ key, href, exact, Icon }) => {
          const current = isCurrent(href, exact);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex min-h-14 flex-col items-center justify-center gap-1 rounded-[20px] px-1 text-[11px] leading-tight font-semibold',
                  current
                    ? 'bg-linear-to-br from-brand-bright to-brand-strong text-white shadow-glow'
                    : 'text-muted hover:text-brand',
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
                <span className="max-w-full truncate">{t(key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SignOutButton() {
  const t = useTranslations('learn.nav');
  const router = useRouter();
  const me = useMe();
  const signOut = useSignOut();
  if (!me.data) return null;
  return (
    <Button
      size="sm"
      variant="secondary"
      aria-disabled={signOut.isPending || undefined}
      onClick={async () => {
        if (signOut.isPending) return;
        await signOut.mutateAsync();
        router.replace('/');
      }}
    >
      {signOut.isPending ? t('signingOut') : t('signOut')}
    </Button>
  );
}

/**
 * Shows the student pages only to a signed-in student; otherwise goes to sign-in and
 * comes back here afterwards. The API checks every request too: this is only so the
 * screen makes sense (docs/12 section 5).
 */
export function StudentGate({ children }: { children: ReactNode }) {
  const t = useTranslations('learn.gate');
  const router = useRouter();
  const pathname = usePathname();
  const me = useMe();
  const signedOut = isSignedOut(me.error);

  useEffect(() => {
    if (signedOut) router.replace({ pathname: '/sign-in', query: { next: pathname } });
  }, [signedOut, router, pathname]);

  if (me.data) return children;
  if (signedOut) return <Loading label={t('redirecting')} />;
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;
  return <Loading label={t('checking')} />;
}
