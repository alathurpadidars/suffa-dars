import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { AdminMenu, AdminSidebar } from './admin-sidebar';
import { DevPreviewBanner } from './dev-preview-banner';

/**
 * Admin layout from the approved admin prototype (design/prototypes/admin): a deep blue
 * sidebar with the links in groups on wide screens; on tablets and phones a top bar whose
 * menu button opens the same sidebar as a drawer. Separate from the student website's layout.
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
      <div className="min-h-dvh lg:grid lg:grid-cols-[252px_minmax(0,1fr)]">
        <AdminSidebar />
        <div className="page-glow flex min-w-0 flex-col">
          <AdminMenu />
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
