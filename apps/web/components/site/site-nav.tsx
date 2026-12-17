import { cn } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { Icon, type IconName } from '@/components/home/icons';
import { Link } from '@/i18n/navigation';
import {
  DESTINATIONS,
  type Destination,
  isCurrentLink,
  type MAIN_NAV,
  type MORE_NAV,
} from '@/lib/site/navigation';

export type NavKey = (typeof MAIN_NAV)[number] | (typeof MORE_NAV)[number];

/** The label of each header link, in `site.nav`: the prototype's wording. */
const LABELS = {
  home: 'home',
  courses: 'courses',
  doubts: 'doubts',
  timetable: 'timetable',
  fees: 'fees',
  about: 'aboutSuffa',
  help: 'helpSupport',
  privacy: 'privacy',
} as const satisfies Record<NavKey, string>;

/** The icons of the More menu (design/prototypes/website/src/app.js, MORE). */
const MORE_ICONS = {
  timetable: 'calendar',
  fees: 'card',
  about: 'info',
  help: 'chat',
  privacy: 'shield',
} as const satisfies Record<(typeof MORE_NAV)[number], IconName>;

// A main link on the blue header; on phones, a row of the menu.
const mainClass = 'rounded-[10px] px-3 py-2.5 text-[15px] font-medium max-[960px]:p-3.5';
const mainState = {
  current: 'bg-white/12 text-white',
  idle: 'text-[#dce8ff] hover:bg-white/8 hover:text-white',
};

// A link of the More menu: a white drop-down on wide screens, rows of the blue phone menu
// below 961 px, as in the prototype. Its focus ring is blue on the white drop-down.
const moreClass =
  'flex items-center gap-3 rounded-xl text-[15px] min-[961px]:px-3 min-[961px]:py-[11px] ' +
  'min-[961px]:focus-visible:outline-(--suffa-blue) max-[960px]:rounded-[10px] max-[960px]:p-3.5 max-[960px]:font-medium';
const moreState = {
  current:
    'min-[961px]:bg-brand-tint min-[961px]:text-brand-ink max-[960px]:bg-white/12 max-[960px]:text-white',
  idle:
    'min-[961px]:text-ink min-[961px]:hover:bg-band max-[960px]:text-[#dce8ff] ' +
    'max-[960px]:hover:bg-white/8 max-[960px]:hover:text-white',
};

/**
 * One link of the header. A destination that is not built yet is shown as plain text
 * with a "Soon" tag, so it never leads to a missing page (lib/site/navigation.ts).
 */
export function NavItem({
  name,
  pathname,
  variant,
  onNavigate,
}: {
  name: NavKey;
  pathname: string;
  variant: 'main' | 'more';
  onNavigate?: () => void;
}) {
  const t = useTranslations('site.nav');
  const destination: Destination = DESTINATIONS[name];
  const more = variant === 'more';
  const icon = more ? (
    <Icon
      name={MORE_ICONS[name as keyof typeof MORE_ICONS]}
      className="size-5 shrink-0 min-[961px]:text-brand-ink"
    />
  ) : null;

  if (destination.kind === 'unavailable') {
    return (
      <span
        className={cn(
          more ? moreClass : cn(mainClass, 'flex items-center gap-2'),
          'cursor-default',
          more ? 'min-[961px]:text-muted max-[960px]:text-[#dce8ff]/70' : 'text-[#dce8ff]/70',
        )}
      >
        {icon}
        {t(LABELS[name])}
        <span className="sr-only"> ({t('notYet')})</span>
        <span
          aria-hidden="true"
          className={cn(
            'rounded-full px-2 py-0.5 text-[11px] leading-4 font-semibold',
            more ? 'min-[961px]:bg-band max-[960px]:bg-white/12' : 'bg-white/12',
          )}
        >
          {t('soon')}
        </span>
      </span>
    );
  }

  const current = isCurrentLink(pathname, destination.href);
  const state = more ? moreState : mainState;
  return (
    <Link
      href={destination.href}
      aria-current={current ? 'page' : undefined}
      onClick={onNavigate}
      className={cn(more ? moreClass : mainClass, current ? state.current : state.idle)}
    >
      {icon}
      {t(LABELS[name])}
    </Link>
  );
}

/**
 * "Soon" in place of a button whose page or action is not built yet (home page sections,
 * the course pages' Join buttons). Text, not a link or a button, so it never leads to a
 * missing page or pretends that something happened. `tone="dark"` on the blue hero.
 */
export function SoonPill({
  label,
  className,
  tone = 'light',
}: {
  label: string;
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const t = useTranslations('site.nav');
  const dark = tone === 'dark';
  return (
    <span
      className={cn(
        'inline-flex min-h-[50px] max-w-full items-center justify-center gap-2 rounded-full border px-6 py-2 text-center font-sans text-base font-semibold',
        dark ? 'border-white/25 bg-white/8 text-white/80' : 'border-line bg-paper text-muted',
        className,
      )}
    >
      {label}
      <span className="sr-only"> ({t('notYet')})</span>
      <span
        aria-hidden="true"
        className={cn(
          'shrink-0 rounded-full px-2 py-0.5 text-[11px] leading-4 font-semibold',
          dark ? 'bg-white/15 text-white' : 'bg-band',
        )}
      >
        {t('soon')}
      </span>
    </span>
  );
}
