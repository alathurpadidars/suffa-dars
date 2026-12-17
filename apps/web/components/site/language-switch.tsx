'use client';

import { cn } from '@suffa/ui';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

/**
 * The same page in the other language, as a small pill switch. Each name is written in
 * its own language. `tone="dark"` on navy or blue surfaces, `"light"` on white.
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
  const dark = tone === 'dark';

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
