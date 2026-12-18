'use client';

import { cn, pillClasses } from '@suffa/ui';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import logo from '@/assets/brand/suffa-logo.png';
import { Icon, type IconName } from '@/components/home/icons';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useMe, useSignOut } from '@/lib/learn/queries';
import { isPreviewAvailable } from '@/lib/preview-access';
import {
  DESTINATIONS,
  isMoreCurrent,
  MAIN_NAV,
  MORE_NAV,
  startsWithHero,
} from '@/lib/site/navigation';
import { LanguageSwitch } from './language-switch';
import { NavItem } from './site-nav';

/** The white pill with the SUFFA logo, as in the prototypes' header and footer. */
export function LogoPill({ className }: { className?: string }) {
  return (
    <span className={cn('flex shrink-0 items-center rounded-xl bg-white px-2.5 py-1.5', className)}>
      <Image src={logo} alt="SUFFA Online Dars" className="h-7 w-auto" priority />
    </span>
  );
}

/**
 * The website header of the prototypes (design/prototypes/website): see-through over
 * the blue hero of the home page and the rebuilt pages, deep blue once the page scrolls
 * (and on pages that do not open with a hero).
 * Home, Courses and Ask a doubt, then a "⋯" button that opens the other pages. On phones
 * (960 px and below) one menu button opens every link as a list, as in the prototype.
 */
export function SiteHeader({ hero }: { hero?: boolean }) {
  const t = useTranslations('site.nav');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [shownPath, setShownPath] = useState(pathname);
  const menuId = useId();
  const moreId = useId();
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const moreBox = useRef<HTMLDivElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const preview = isPreviewAvailable();

  // A new page closes both menus (also after the browser's back button).
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
    setMoreOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The phone menu is not used on wide screens: close it when the window grows.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 961px)');
    const onChange = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  // Escape closes the open menu and puts the focus back on its button; a click outside,
  // or Tab past the end of the More menu, closes it too.
  useEffect(() => {
    if (!open && !moreOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (moreOpen) {
        setMoreOpen(false);
        moreButton.current?.focus();
      } else {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (moreOpen && !moreBox.current?.contains(target)) setMoreOpen(false);
      if (open && !header.current?.contains(target)) setOpen(false);
    };
    const onFocus = (event: FocusEvent) => {
      if (moreOpen && !moreBox.current?.contains(event.target as Node)) setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('focusin', onFocus);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('focusin', onFocus);
    };
  }, [open, moreOpen]);

  // `hero` is for a page whose address says nothing, such as "Page not found".
  const solid = !(hero ?? startsWithHero(pathname)) || scrolled || open;
  const closeMenus = () => {
    setOpen(false);
    setMoreOpen(false);
  };

  return (
    <header
      ref={header}
      className={cn(
        'surface-dark sticky top-0 z-50 transition-[background-color,box-shadow] duration-200',
        solid && 'bg-[#062a66]/92 shadow-[0_10px_30px_-20px_#000] backdrop-blur-[14px]',
      )}
    >
      <div className="relative mx-auto flex h-[72px] max-w-[1240px] items-center gap-5 px-[max(5vw,16px)]">
        <Link href="/" aria-label={t('logo')} className="rounded-xl">
          <LogoPill />
        </Link>
        {/* Before the links in the page order, so Tab reaches the open menu next; drawn at
            the end of the bar on phones. */}
        <button
          ref={menuButton}
          type="button"
          aria-label={t('openMenu')}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          className="order-last grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-white min-[961px]:hidden"
        >
          <Icon name="menu" strokeWidth={2} />
        </button>
        <nav
          id={menuId}
          aria-label={t('label')}
          className={cn(
            'ms-auto items-center gap-1 min-[961px]:flex',
            open
              ? 'max-[960px]:absolute max-[960px]:inset-x-4 max-[960px]:top-[72px] max-[960px]:flex max-[960px]:max-h-[calc(100dvh-88px)] max-[960px]:flex-col max-[960px]:items-stretch max-[960px]:overflow-y-auto max-[960px]:rounded-[18px] max-[960px]:border max-[960px]:border-white/15 max-[960px]:bg-[#062a66] max-[960px]:p-2 max-[960px]:shadow-[0_20px_40px_-20px_#000]'
              : 'hidden',
          )}
        >
          {MAIN_NAV.map((name) => (
            <NavItem
              key={name}
              name={name}
              pathname={pathname}
              variant="main"
              onNavigate={closeMenus}
            />
          ))}
          <div ref={moreBox} className="relative flex max-[960px]:contents">
            <button
              ref={moreButton}
              type="button"
              aria-label={t('more')}
              aria-expanded={moreOpen}
              aria-controls={moreId}
              onClick={() => setMoreOpen((value) => !value)}
              className={cn(
                'grid size-11 place-items-center rounded-[10px] max-[960px]:hidden',
                moreOpen || isMoreCurrent(pathname)
                  ? 'bg-white/12 text-white'
                  : 'text-[#dce8ff] hover:bg-white/12 hover:text-white',
              )}
            >
              <Icon name="dots" strokeWidth={3} className="size-6" />
            </button>
            <div
              id={moreId}
              className={cn(
                'max-[960px]:contents min-[961px]:absolute min-[961px]:end-0 min-[961px]:top-[calc(100%+10px)] min-[961px]:z-60 min-[961px]:min-w-[230px] min-[961px]:flex-col min-[961px]:rounded-[18px] min-[961px]:border min-[961px]:border-line min-[961px]:bg-paper min-[961px]:p-1.5 min-[961px]:shadow-[0_30px_60px_-30px_#000]',
                // Shown, it pops in as the prototype's menu does; not with reduced motion.
                moreOpen
                  ? 'min-[961px]:flex min-[961px]:motion-safe:animate-[suffa-pop_0.25s_ease]'
                  : 'min-[961px]:hidden',
              )}
            >
              {MORE_NAV.map((name) => (
                <NavItem
                  key={name}
                  name={name}
                  pathname={pathname}
                  variant="more"
                  onNavigate={closeMenus}
                />
              ))}
            </div>
          </div>
          {preview ? <MenuSignIn label={t('signIn')} onNavigate={closeMenus} /> : null}
        </nav>
        <div className="flex shrink-0 items-center gap-2.5 max-[960px]:ms-auto">
          <LanguageSwitch />
          <AccountActions />
        </div>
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
      className="rounded-[10px] p-3.5 text-[15px] font-medium text-[#dce8ff] hover:bg-white/8 hover:text-white min-[961px]:hidden"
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
        href={DESTINATIONS.fees.href}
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
          className="absolute end-0 top-[calc(100%+10px)] z-60 w-[min(340px,calc(100vw-32px))] rounded-[20px] border border-line bg-paper p-2 text-ink shadow-[0_30px_60px_-30px_#000]"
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
