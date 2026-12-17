// Small rules for the website header and footer, kept apart from the components so they
// are tested.

/**
 * Pages that open with the blue page hero of the prototype. The header stays see-through
 * over the hero until the page scrolls, as in design/prototypes/website. Add a page here
 * when it gets a PageHero (components/site/page-hero.tsx) or the home hero.
 */
const HERO_PAGES: readonly string[] = [
  '/',
  '/about',
  '/help',
  '/privacy',
  '/refund',
  '/courses',
  '/fees',
];

/**
 * Every course page, "/courses/{code}", opens with a hero too, whatever the code: the
 * course's page, its error page and its not-found page (courses/[code]/not-found.tsx).
 */
const COURSE_PAGE = /^\/courses\/[^/]+$/;

/** Whether the page at this path (without the locale) opens with a blue hero. */
export function startsWithHero(pathname: string): boolean {
  return HERO_PAGES.includes(pathname) || COURSE_PAGE.test(pathname);
}

/**
 * Where a website link goes.
 * - `page`: a page that is built.
 * - `section`: the page is not built yet, so the link opens the section of the home page
 *   that already shows the same information.
 * - `unavailable`: nothing to open yet. The link is shown as "Soon" and goes nowhere,
 *   never to a page that does not exist.
 * `waitsFor` says what the page needs before it can be built; update it when it is.
 */
export type Destination =
  | { kind: 'page'; href: string }
  | { kind: 'section'; href: string; waitsFor: string }
  | { kind: 'unavailable'; waitsFor: string };

/** Every destination of the header menus, with what each still waits for. */
export const DESTINATIONS = {
  home: { kind: 'page', href: '/' },
  courses: { kind: 'page', href: '/courses' },
  doubts: {
    kind: 'unavailable',
    waitsFor:
      'The Ask a doubt page: the doubts API (lane 3, module `doubts`), sign-in (decision log ' +
      'D-08) and enrolments, so only students of the course can ask.',
  },
  timetable: {
    kind: 'section',
    href: '/#schedule',
    waitsFor: 'The Timetable page: the week of classes from the courses API (lane 3).',
  },
  fees: { kind: 'page', href: '/fees' },
  about: { kind: 'page', href: '/about' },
  help: { kind: 'page', href: '/help' },
  privacy: { kind: 'page', href: '/privacy' },
  refund: { kind: 'page', href: '/refund' },
} as const satisfies Record<string, Destination>;

export type DestinationKey = keyof typeof DESTINATIONS;

/** The header's main links, in the prototype's order (design/prototypes/website/src/app.js, NAV). */
export const MAIN_NAV = ['home', 'courses', 'doubts'] as const satisfies readonly DestinationKey[];

/** The "⋯" More menu, in the prototype's order (app.js, MORE). */
export const MORE_NAV = [
  'timetable',
  'fees',
  'about',
  'help',
  'privacy',
] as const satisfies readonly DestinationKey[];

/** The query parameter of the Fees page that opens one course's plans: "/fees?course=women". */
export const FEES_COURSE_PARAM = 'course';

/**
 * The Fees page, opened at one course's plans when a course code is given. The language
 * switch keeps the query (components/site/language-switch.tsx), so the same course stays
 * open in the other language.
 */
export function feesHref(courseCode?: string): string {
  const href = DESTINATIONS.fees.href;
  if (!courseCode) return href;
  return `${href}?${new URLSearchParams({ [FEES_COURSE_PARAM]: courseCode })}`;
}

/** The link of a destination, or null when it is not available yet. */
export function destinationHref(key: DestinationKey): string | null {
  const destination: Destination = DESTINATIONS[key];
  return destination.kind === 'unavailable' ? null : destination.href;
}

/**
 * Whether a header link points at the page being shown: the page itself or a page under
 * it ("/courses/men" for "/courses"). The home link is marked on the home page only.
 * Links to a section of the home page ("/#fees") are never marked.
 */
export function isCurrentLink(pathname: string, href: string): boolean {
  if (href.includes('#')) return false;
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Whether the More button is marked: one of its pages is being shown. */
export function isMoreCurrent(pathname: string): boolean {
  return MORE_NAV.some((key) => {
    const href = destinationHref(key);
    return href !== null && isCurrentLink(pathname, href);
  });
}
