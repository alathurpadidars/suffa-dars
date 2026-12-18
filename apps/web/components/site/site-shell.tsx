import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { DevNotice } from '@/components/dev-notice';
import { Link } from '@/i18n/navigation';
import { isPreviewAvailable } from '@/lib/preview-access';
import { DESTINATIONS } from '@/lib/site/navigation';
import { LogoPill, SiteHeader } from './site-header';

export const MAIN_SITE_URL = 'https://alathurpadidars.in';

/**
 * The public website with the texts its client parts need: the (public) layout, and the
 * "Page not found" page, which is outside that layout (app/[locale]/not-found.tsx).
 * `hero`: the page opens with a blue hero though its address is not listed in
 * lib/site/navigation.ts.
 */
export async function PublicSite({ children, hero }: { children: ReactNode; hero?: boolean }) {
  const { common, site } = await getMessages();
  // The home page renders on the server; its client parts need only these texts.
  const { hero: homeHero, app } = site.home;
  return (
    <NextIntlClientProvider messages={{ common, site: { ...site, home: { hero: homeHero, app } } }}>
      <SiteShell hero={hero} reveal>
        {children}
      </SiteShell>
    </NextIntlClientProvider>
  );
}

/**
 * The public website's frame, as in the approved prototype (design/prototypes/website):
 * the blue header and the deep navy footer. Admin has its own, separate layout.
 */
export async function SiteShell({
  children,
  hero,
  reveal,
}: {
  children: ReactNode;
  hero?: boolean;
  /** Fade the page's blocks in as they scroll into view ("site-reveal", app/globals.css). */
  reveal?: boolean;
}) {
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
      <SiteHeader hero={hero} />
      <main id="main" className={reveal ? 'site-reveal flex-1' : 'flex-1'}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

// Until their own pages are rebuilt, most footer links open a section of the home page
// (DESTINATIONS in lib/site/navigation.ts).
async function SiteFooter() {
  const t = await getTranslations('site.footer');
  const preview = isPreviewAvailable();
  const columns: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: t('learn'),
      links: [
        { label: t('courses'), href: '/courses' },
        { label: t('tahseen'), href: '/courses/tahseen' },
        { label: t('qasas'), href: '/courses/qasas' },
        { label: t('timetable'), href: DESTINATIONS.timetable.href },
      ],
    },
    {
      title: t('join'),
      links: [
        { label: t('mens'), href: '/courses/men' },
        { label: t('womens'), href: '/courses/women' },
        { label: t('fees'), href: DESTINATIONS.fees.href },
        ...(preview ? [{ label: t('signIn'), href: '/sign-in' }] : []),
      ],
    },
    {
      title: t('suffa'),
      links: [
        { label: t('aboutSuffa'), href: '/about' },
        { label: t('help'), href: '/help' },
        // The page shows the policy as a draft until it is approved (lib/site/legal.ts).
        { label: t('privacy'), href: '/privacy' },
        // Not in the prototype's footer; added so the refund page can be found (Razorpay
        // asks for it on the site). The page says the policy is not published yet.
        { label: t('refund'), href: '/refund' },
      ],
    },
  ];

  return (
    <footer className="surface-dark bg-[#061532] pt-14 pb-8 text-[#a3b6d9]">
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
                      className="inline-block py-1.5 text-[15px] text-[#a3b6d9] hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-[#1b3b75] pt-5 text-sm">
          <span>{t('copy')}</span>
          <a href={MAIN_SITE_URL} className="hover:text-white">
            {t('mainSite')}
          </a>
        </div>
      </div>
    </footer>
  );
}
