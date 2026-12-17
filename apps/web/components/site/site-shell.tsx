import { ExternalLink } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { FlowWaves } from '@/components/brand/flow-waves';
import { DevNotice } from '@/components/dev-notice';
import { Wordmark } from '@/components/wordmark';
import { Link } from '@/i18n/navigation';
import { isPreviewAvailable } from '@/lib/preview-access';
import { LanguageSwitch } from './language-switch';
import { AccountLinks, SiteNav } from './site-nav';

export const MAIN_SITE_URL = 'https://alathurpadidars.in';

/**
 * The public website's frame, in the SUFFA app's V12 look (docs/11-ui-ux.md section 2):
 * a slim navy strip, a frosted white header with pill links, and a navy footer with the
 * app's flowing waves. Admin has its own, separate layout.
 */
export async function SiteShell({ children }: { children: ReactNode }) {
  const t = await getTranslations('site');

  return (
    <div className="flex min-h-dvh flex-col bg-paper-alt">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-4 focus:py-2"
      >
        {t('skipToContent')}
      </a>
      <div className="surface-dark bg-navy-deep text-[13px] text-on-dark-muted">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-1.5 sm:px-6">
          <p className="max-sm:hidden">{t('topBar.runBy')}</p>
          <a
            href={MAIN_SITE_URL}
            className="inline-flex items-center gap-1.5 font-medium text-brand-light hover:text-white hover:underline"
          >
            {t('topBar.mainSite')}
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
          <LanguageSwitch />
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6">
          <Link href="/" className="rounded-lg">
            <Wordmark />
          </Link>
          <div className="order-last w-full md:order-none md:w-auto">
            <SiteNav />
          </div>
          <AccountLinks />
        </div>
      </header>
      <DevNotice />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

async function SiteFooter() {
  const t = await getTranslations('site');
  const preview = isPreviewAvailable();
  const linkClass = 'text-on-dark hover:text-white hover:underline';
  const headingClass =
    'font-display text-xs font-semibold tracking-[0.14em] text-brand-light uppercase';

  return (
    <footer className="surface-dark relative isolate overflow-hidden bg-navy-deep text-on-dark">
      <FlowWaves className="opacity-60" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Wordmark tone="dark" />
          <p className="max-w-sm text-[15px] leading-relaxed text-on-dark-muted">
            {t('footer.about')}
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className={headingClass}>{t('footer.explore')}</h2>
          <ul className="flex flex-col gap-2 text-[15px]">
            <li>
              <Link href="/courses" className={linkClass}>
                {t('nav.courses')}
              </Link>
            </li>
            <li>
              <Link href="/free-classes" className={linkClass}>
                {t('nav.freeClasses')}
              </Link>
            </li>
            {preview ? (
              <li>
                <Link href="/sign-in" className={linkClass}>
                  {t('nav.signIn')}
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className={headingClass}>{t('footer.runBy')}</h2>
          <ul className="flex flex-col gap-2 text-[15px] text-on-dark">
            <li>{t('footer.adsa')}</li>
            <li>{t('footer.dars')}</li>
            <li>
              <a href={MAIN_SITE_URL} className={`${linkClass} inline-flex items-center gap-1.5`}>
                {t('footer.mainSite')}
                <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-on-dark-muted sm:px-6">
          {t('footer.rights', { year: new Date().getUTCFullYear() })}
        </p>
      </div>
    </footer>
  );
}
