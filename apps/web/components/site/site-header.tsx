'use client';

import { cn, pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/home/icons';
import { Wordmark } from '@/components/wordmark';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useMe, useSignOut } from '@/lib/learn/queries';
import { isPreviewAvailable } from '@/lib/preview-access';
import { LanguageSwitch } from './language-switch';

// Until their own pages are rebuilt, Timetable, Ask a doubt, Fees, About and Help open
// the matching section of the home page.
const links = [
  { key: 'courses', href: '/courses' },
  { key: 'timetable', href: '/#schedule' },
  { key: 'doubts', href: '/#doubts' },
  { key: 'fees', href: '/#fees' },
  { key: 'about', href: '/#about' },
  { key: 'help', href: '/#faq' },
] as const;

/** The white pill with the SUFFA logo, as in the prototypes' header and footer. */
export function LogoPill({ className }: { className?: string }) {
  return (
    <span className={cn('flex shrink-0 items-center rounded-xl bg-white px-2.5 py-1.5', className)}>
      <Wordmark size="sm" />
    </span>
  );
}

/**
 * The website header of the prototypes (design/prototypes/website): see-through over
 * the home page's blue hero, deep blue once the page scrolls (and on every other page).
 * On phones the links open from a menu button.
 */
export function SiteHeader() {
  const t = useTranslations('site.nav');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const preview = isPreviewAvailable();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const solid = pathname !== '/' || scrolled || open;

  return (
    <header
      className={cn(
        'surface-dark sticky top-0 z-50 transition-[background-color,box-shadow] duration-200',
        solid &&
          'bg-(color:--suffa-banner-end)/92 shadow-[0_10px_30px_-20px_var(--suffa-black)] backdrop-blur-[14px]',
      )}
    >
      <div className="relative mx-auto flex h-[72px] max-w-[1240px] items-center gap-5 px-[max(5vw,16px)]">
        <Link href="/" aria-label={t('logo')} className="rounded-xl">
          <LogoPill />
        </Link>
        <nav
          id={menuId}
          aria-label={t('label')}
          className={cn(
            'ms-auto gap-1 min-[961px]:flex',
            open
              ? 'absolute inset-x-4 top-[72px] flex flex-col rounded-[18px] border border-white/15 bg-(color:--suffa-banner-end) p-2 shadow-[0_20px_40px_-20px_var(--suffa-black)]'
              : 'hidden',
          )}
        >
          {links.map(({ key, href }) => {
            const current = href === '/courses' && pathname.startsWith('/courses');
            return (
              <Link
                key={key}
                href={href}
                aria-current={current ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  'rounded-[10px] px-3 py-2.5 text-[15px] font-medium max-[960px]:p-3.5',
                  current
                    ? 'bg-white/12 text-white'
                    : 'text-(color:--suffa-navigation-text) hover:bg-white/8 hover:text-white',
                )}
              >
                {t(key)}
              </Link>
            );
          })}
          {preview ? <MenuSignIn label={t('signIn')} onNavigate={() => setOpen(false)} /> : null}
        </nav>
        <div className="flex shrink-0 items-center gap-2.5 max-[960px]:ms-auto">
          <LanguageSwitch />
          <AccountActions />
        </div>
        <button
          type="button"
          aria-label={t('openMenu')}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          className="grid size-11 place-items-center rounded-xl bg-white/10 text-white min-[961px]:hidden"
        >
          <Icon name="menu" strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}

/** "Sign in" inside the phone menu, for visitors only. */
function MenuSignIn({ label, onNavigate }: { label: string; onNavigate: () => void }) {
  const me = useMe();
  if (me.isPending || me.data) return null;
  return (
    <Link
      href="/sign-in"
      onClick={onNavigate}
      className="rounded-[10px] p-3.5 text-[15px] font-medium text-(color:--suffa-navigation-text) hover:bg-white/8 hover:text-white min-[961px]:hidden"
    >
      {label}
    </Link>
  );
}

/** Sign in and Join now for visitors; the account menu once signed in. */
function AccountActions() {
  const t = useTranslations('site.nav');
  const me = useMe();
  const preview = isPreviewAvailable();

  if (preview && me.data) return <AccountMenu name={me.data.fullName} />;
  return (
    <>
      {preview && !me.isPending ? (
        <Link
          href="/sign-in"
          className={pillClasses({ variant: 'glass', size: 'sm', className: 'max-[960px]:hidden' })}
        >
          {t('signIn')}
        </Link>
      ) : null}
      <Link
        href="/#fees"
        className={pillClasses({ variant: 'white', size: 'sm', className: 'max-[520px]:hidden' })}
      >
        {t('joinNow')}
      </Link>
    </>
  );
}

function AccountMenu({ name }: { name: string }) {
  const t = useTranslations('site.nav.account');
  const router = useRouter();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const item =
    'flex w-full items-center gap-3 rounded-xl p-2.5 text-start text-[15px] text-ink hover:bg-band';
  const entries: { key: 'myClasses' | 'askDoubt' | 'profile'; href: string; icon: IconName }[] = [
    { key: 'myClasses', href: '/learn', icon: 'home' },
    { key: 'askDoubt', href: '/learn/doubts', icon: 'chat' },
    { key: 'profile', href: '/learn/profile', icon: 'user' },
  ];

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label={t('label')}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-white/18 bg-white/10 ps-1.5 pe-3.5 text-[15px] font-semibold text-white max-[960px]:pe-1.5"
      >
        <span
          aria-hidden="true"
          className="grid size-8 place-items-center rounded-full bg-accent font-bold text-on-accent"
        >
          {name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="max-w-40 truncate max-[960px]:hidden">{name}</span>
      </button>
      {open ? (
        <div
          id={menuId}
          className="absolute end-0 top-[calc(100%+10px)] z-60 w-[min(340px,calc(100vw-32px))] rounded-[20px] border border-line bg-paper p-2 text-ink shadow-[0_30px_60px_-30px_var(--suffa-black)]"
        >
          {entries.map(({ key, href, icon }) => (
            <Link key={key} href={href} className={item} onClick={() => setOpen(false)}>
              <Icon name={icon} />
              {t(key)}
            </Link>
          ))}
          <button
            type="button"
            className={item}
            aria-disabled={signOut.isPending || undefined}
            onClick={async () => {
              if (signOut.isPending) return;
              await signOut.mutateAsync();
              setOpen(false);
              router.replace('/');
            }}
          >
            <Icon name="out" />
            {signOut.isPending ? t('signingOut') : t('signOut')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
