import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { DevNotice } from '@/components/dev-notice';
import { Link } from '@/i18n/navigation';
import { isPreviewAvailable } from '@/lib/preview-access';
import { LogoPill, SiteHeader } from './site-header';

export const MAIN_SITE_URL = 'https://alathurpadidars.in';

/**
 * The public website's frame, as in the approved prototype (design/prototypes/website):
 * the blue header and the deep navy footer. Admin has its own, separate layout.
 */
export async function SiteShell({ children }: { children: ReactNode }) {
  const t = await getTranslations('site');

  return (
    <div className="flex min-h-dvh flex-col bg-paper-alt">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-paper focus:px-4 focus:py-2"
      >
        {t('skipToContent')}
      </a>
      <DevNotice />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

// Until their own pages are rebuilt, most footer links open a section of the home page.
async function SiteFooter() {
  const t = await getTranslations('site.footer');
  const preview = isPreviewAvailable();
  const columns: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: t('learn'),
      links: [
        { label: t('courses'), href: '/courses' },
        { label: t('tahseen'), href: '/#free' },
        { label: t('qasas'), href: '/#free' },
        { label: t('timetable'), href: '/#schedule' },
      ],
    },
    {
      title: t('join'),
      links: [
        { label: t('mens'), href: '/#course' },
        { label: t('womens'), href: '/#course' },
        { label: t('fees'), href: '/#fees' },
        ...(preview ? [{ label: t('signIn'), href: '/sign-in' }] : []),
      ],
    },
    {
      title: t('suffa'),
      links: [
        { label: t('aboutSuffa'), href: '/#about' },
        { label: t('help'), href: '/#faq' },
        // TODO(lead): the policy text (design/content/privacy-policy.txt) has blanks to
        // fill and needs a lawyer's review; its page comes in a later step.
        { label: t('privacy'), href: '/privacy' },
      ],
    },
  ];

  return (
    <footer className="surface-dark bg-(color:--suffa-midnight) pt-14 pb-8 text-(color:--suffa-footer-text)">
      <div className="mx-auto max-w-[1240px] px-[max(5vw,16px)]">
        <div className="grid grid-cols-2 gap-8 min-[801px]:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-full min-[801px]:col-span-1">
            <LogoPill className="mb-3.5 inline-flex" />
            <p className="max-w-[36ch]">{t('about')}</p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="mb-3 font-display text-[15px] font-semibold text-white">
                {column.title}
              </h2>
              <ul className="grid gap-1">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-[15px] text-(color:--suffa-footer-text) hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-(color:--suffa-footer-line) pt-5 text-sm">
          <span>{t('copy')}</span>
          <a href={MAIN_SITE_URL} className="hover:text-white">
            {t('mainSite')}
          </a>
        </div>
      </div>
    </footer>
  );
}
