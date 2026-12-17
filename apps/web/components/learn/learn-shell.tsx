import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { DevNotice } from '@/components/dev-notice';
import { LanguageSwitch } from '@/components/site/language-switch';
import { Wordmark } from '@/components/wordmark';
import { Link } from '@/i18n/navigation';
import { LearnNav, LearnTabBar, SignOutButton, StudentGate } from './learn-nav';

/**
 * The student area, like the Android app's main screens (docs/14): My learning,
 * My doubts and Profile. A frosted white bar on wide screens; on a phone, the V12 app's
 * floating tab bar at the bottom.
 */
export async function LearnShell({ children }: { children: ReactNode }) {
  const t = await getTranslations('site');

  return (
    <div className="page-glow flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-4 focus:py-2"
      >
        {t('skipToContent')}
      </a>
      <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6">
          <Link href="/" className="rounded-lg">
            <Wordmark />
          </Link>
          <div className="max-md:hidden">
            <LearnNav />
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitch tone="light" />
            <SignOutButton />
          </div>
        </div>
      </header>
      <DevNotice />
      <main
        id="main"
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-32 sm:px-6 sm:pt-8 md:pb-12"
      >
        <StudentGate>{children}</StudentGate>
      </main>
      <LearnTabBar />
    </div>
  );
}
