'use client';

import { cn } from '@suffa/ui';
import {
  Clapperboard,
  IndianRupee,
  LayoutDashboard,
  MessageCircleQuestion,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useOverview } from '@/lib/admin/queries';

// Only pages that exist are listed. Add a section here when its page is built.
const sections = [
  { key: 'overview', href: '/admin', Icon: LayoutDashboard, exact: true },
  { key: 'classes', href: '/admin/classes', Icon: Clapperboard, exact: false },
  { key: 'students', href: '/admin/students', Icon: Users, exact: false },
  { key: 'payments', href: '/admin/payments', Icon: IndianRupee, exact: false },
  { key: 'doubts', href: '/admin/doubts', Icon: MessageCircleQuestion, exact: false },
] as const;

export function AdminNav() {
  const t = useTranslations('admin.nav');
  const pathname = usePathname();
  const openDoubts = useOverview().data?.doubts.open ?? 0;

  return (
    <nav aria-label={t('label')}>
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {sections.map(({ key, href, Icon, exact }) => {
          const current = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={key} className="shrink-0 lg:shrink">
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-[15px] font-medium whitespace-nowrap transition-colors',
                  current
                    ? 'bg-linear-to-br from-brand-bright to-brand-strong font-semibold text-white shadow-glow'
                    : 'text-on-dark hover:bg-white/10 hover:text-white',
                )}
              >
                <Icon aria-hidden="true" className="size-[1.125rem] shrink-0" />
                <span>{t(key)}</span>
                {key === 'doubts' && openDoubts > 0 ? (
                  <span className="ms-auto rounded-full bg-accent px-2 text-xs leading-5 font-bold text-on-accent">
                    {openDoubts}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
