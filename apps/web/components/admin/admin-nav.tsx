'use client';

import { cn } from '@suffa/ui';
import {
  Clapperboard,
  CreditCard,
  House,
  type LucideIcon,
  MessageCircleQuestion,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { type AdminSectionKey, isCurrentSection, visibleNav } from '@/lib/admin/nav';
import { useOverview } from '@/lib/admin/queries';
import { useStaffPermissions } from '@/lib/admin/staff-queries';

const icons: Record<AdminSectionKey, LucideIcon> = {
  overview: House,
  students: Users,
  classes: Clapperboard,
  doubts: MessageCircleQuestion,
  payments: CreditCard,
};

/**
 * The sidebar's links in their groups, as in the approved prototype (design/prototypes/admin):
 * light text on the blue sidebar, the current page a white pill. A link the staff member's
 * permissions do not allow is left out (lib/admin/nav.ts). `onNavigate` closes the phone menu.
 */
export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('admin.nav');
  const pathname = usePathname();
  const permissions = useStaffPermissions();
  const openDoubts = useOverview().data?.doubts.open ?? 0;

  return (
    <nav aria-label={t('label')}>
      {visibleNav(permissions).map((group) => (
        <div key={group.key}>
          <p className="px-2.5 pt-3.5 pb-1 text-xs font-semibold text-(color:--suffa-sidebar-caption)">
            {t(`groups.${group.key}`)}
          </p>
          <ul className="flex flex-col gap-1">
            {group.sections.map((section) => {
              const current = isCurrentSection(pathname, section);
              const Icon = icons[section.key];
              return (
                <li key={section.key}>
                  <Link
                    href={section.href}
                    onClick={onNavigate}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-[15px] transition-colors',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                      current
                        ? 'bg-white font-semibold text-(color:--suffa-sidebar-active) shadow-[0_10px_20px_-12px_var(--suffa-black)]'
                        : 'font-medium text-(color:--suffa-navigation-text) hover:bg-white/8 hover:text-white',
                    )}
                  >
                    <Icon aria-hidden="true" className="size-[1.125rem] shrink-0" />
                    <span>{t(section.key)}</span>
                    {section.key === 'doubts' && openDoubts > 0 ? (
                      <span className="ms-auto grid h-[22px] min-w-[22px] place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-on-accent">
                        {openDoubts}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
