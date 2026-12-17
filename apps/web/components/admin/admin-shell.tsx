import { ExternalLink } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { FlowWaves } from '@/components/brand/flow-waves';
import { Wordmark } from '@/components/wordmark';
import { Link } from '@/i18n/navigation';
import { AdminNav } from './admin-nav';
import { DevPreviewBanner } from './dev-preview-banner';

/**
 * Admin layout, in the SUFFA app's V12 colours: a navy sidebar with the app's waves on
 * wide screens, a navy top bar with the same links on tablets and phones (no hidden menu,
 * so nothing is more than one tap away). Separate from the student website's layout.
 */
export async function AdminShell({ children }: { children: ReactNode }) {
  const t = await getTranslations('admin');

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-4 focus:py-2"
      >
        {t('skipToContent')}
      </a>
      <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        <header className="surface-dark relative isolate overflow-hidden bg-[linear-gradient(160deg,#0a3f8f,var(--suffa-navy)_45%,var(--suffa-navy-deep))] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
          <FlowWaves className="opacity-50 max-lg:hidden" />
          <div className="flex flex-col gap-3 px-4 pt-4 pb-3 sm:px-6 lg:flex-1 lg:gap-8 lg:px-4 lg:pt-7">
            <Link href="/admin" className="self-start rounded-md px-1 lg:px-2">
              <Wordmark area={t('brand.area')} tone="dark" />
            </Link>
            <AdminNav />
          </div>
          <div className="hidden px-4 pb-6 lg:block">
            <Link
              href="/"
              className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-on-dark-muted hover:bg-white/10 hover:text-white"
            >
              <ExternalLink aria-hidden="true" className="size-4" />
              {t('nav.website')}
            </Link>
          </div>
        </header>
        <div className="page-glow flex min-w-0 flex-col">
          <DevPreviewBanner />
          <main
            id="main"
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
