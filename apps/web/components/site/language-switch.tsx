'use client';

import { cn } from '@suffa/ui';
import { useLocale, useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

/**
 * The same page in the other language, as a small pill switch. Each name is written in
 * its own language. `tone="dark"` on navy or blue surfaces, `"light"` on white.
 *
 * The page's query, such as the open course of the Fees page ("?course=women"), is kept
 * when the language changes. It is read on click, not while rendering, so that pages
 * built ahead of time stay so; without JavaScript the link opens the page without it.
 */
export function LanguageSwitch({
  className,
  tone = 'dark',
}: {
  className?: string;
  tone?: 'dark' | 'light';
}) {
  const t = useTranslations('common.language');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const dark = tone === 'dark';

  function keepQuery(
    event: MouseEvent<HTMLAnchorElement>,
    target: (typeof routing.locales)[number],
  ) {
    const { search, hash } = window.location;
    const plainClick =
      event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (!search || !plainClick || event.defaultPrevented) return;
    event.preventDefault();
    router.push(`${pathname}${search}${hash}`, { locale: target });
  }

  return (
    <nav
      aria-label={t('label')}
      className={cn(
        'flex items-center gap-0.5 rounded-full p-0.5',
        dark ? 'bg-white/10' : 'border border-line bg-paper',
        className,
      )}
    >
      {routing.locales.map((item) => {
        const current = item === locale;
        return (
          <Link
            key={item}
            href={pathname}
            locale={item}
            lang={item}
            aria-current={current ? 'true' : undefined}
            onClick={current ? undefined : (event) => keepQuery(event, item)}
            className={cn(
              'flex min-h-8 items-center rounded-full px-3 text-[13px] font-semibold',
              current
                ? dark
                  ? 'bg-white text-brand-strong'
                  : 'bg-brand text-white'
                : dark
                  ? 'text-on-dark hover:text-white'
                  : 'text-muted hover:text-brand',
            )}
          >
            {t(item)}
          </Link>
        );
      })}
    </nav>
  );
}
