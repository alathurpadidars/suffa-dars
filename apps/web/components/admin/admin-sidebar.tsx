'use client';

import { ExternalLink, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { StarField } from '@/components/site/pattern';
import { LogoPill } from '@/components/site/site-header';
import { Link } from '@/i18n/navigation';
import { AdminNav } from './admin-nav';

const sidebarBackground =
  'bg-[linear-gradient(170deg,var(--suffa-banner-start),#0a43ae_45%,var(--suffa-banner-end))]';

/** The sidebar's contents: brand, grouped links, and the way back to the website. */
function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('admin');
  return (
    <>
      <Link
        href="/admin"
        onClick={onNavigate}
        className="flex items-center gap-2.5 self-start rounded-xl px-1.5 pt-1 pb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <LogoPill className="px-[9px]" />
        <span>
          <span className="block font-display text-sm font-semibold">{t('brand.area')}</span>
          <span className="block text-xs leading-tight text-(color:--suffa-banner-caption)">
            {t('brand.panel')}
          </span>
        </span>
      </Link>
      <AdminNav onNavigate={onNavigate} />
      <Link
        href="/"
        onClick={onNavigate}
        className="mt-auto flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-sm text-(color:--suffa-navigation-text) hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <ExternalLink aria-hidden="true" className="size-4" />
        {t('nav.website')}
      </Link>
    </>
  );
}

/**
 * The admin sidebar of the approved prototype (design/prototypes/admin): deep blue with the
 * star lattice, always in view on wide screens. Below `lg` it is hidden and `AdminMenu`
 * opens the same contents as a drawer.
 */
export function AdminSidebar() {
  return (
    <aside
      className={`surface-dark sticky top-0 isolate hidden h-dvh flex-col gap-1 overflow-y-auto px-3.5 py-[18px] text-white lg:flex ${sidebarBackground}`}
    >
      <StarField className="absolute inset-0 -z-10 size-full" />
      <SidebarBody />
    </aside>
  );
}

/**
 * Phones and tablets: a top bar with a menu button. The menu is a modal <dialog>, so focus
 * stays inside it, Esc closes it and the page behind is inert. It slides in from the start
 * side (the right in Arabic) and closes when a link is chosen or the backdrop is tapped.
 */
export function AdminMenu() {
  const t = useTranslations('admin');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const dialogId = useId();

  // A tap on the dimmed backdrop lands on the <dialog> itself (the panel fills the rest), and
  // closes the menu. Keyboard users close it with Esc or the close button.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) setOpen(false);
    };
    dialog.addEventListener('click', onBackdrop);
    return () => dialog.removeEventListener('click', onBackdrop);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    // The page behind should not scroll while the menu is open.
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="sticky top-0 z-30 flex h-[66px] items-center gap-3 border-b border-line bg-paper/90 px-4 backdrop-blur-md sm:px-6 lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('nav.openMenu')}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        className="grid size-11 place-items-center rounded-xl border border-line bg-paper text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>
      <Link href="/admin" className="flex items-center gap-2 rounded-xl">
        <LogoPill className="border border-line" />
        <span className="font-display text-sm font-semibold text-ink">{t('brand.area')}</span>
      </Link>

      <dialog
        id={dialogId}
        ref={dialogRef}
        aria-label={t('nav.label')}
        onClose={close}
        className="fixed inset-y-0 start-0 end-auto m-0 h-dvh max-h-none w-[252px] max-w-[85vw] bg-transparent p-0 backdrop:bg-(color:--suffa-drawer-overlay)"
      >
        <div
          className={`surface-dark relative isolate flex h-full flex-col gap-1 overflow-y-auto px-3.5 py-[18px] text-white ${sidebarBackground}`}
        >
          <StarField className="absolute inset-0 -z-10 size-full" />
          <button
            type="button"
            onClick={close}
            aria-label={t('nav.closeMenu')}
            className="absolute end-3 top-3 grid size-11 place-items-center rounded-xl text-(color:--suffa-navigation-text) hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
          <SidebarBody onNavigate={close} />
        </div>
      </dialog>
    </div>
  );
}
