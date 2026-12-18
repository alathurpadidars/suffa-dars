import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';
import { Link } from '@/i18n/navigation';
import { StarField } from './pattern';

// The blue band at the top of every website page except home, as in the approved
// prototype (design/prototypes/website: `hero()` in src/app.js, `.ph` in src/extra.css):
// breadcrumb, title, an optional line under it, the star pattern and the wave. It sits
// under the see-through header, so list the page in lib/site/navigation.ts.

/** One step of the breadcrumb after "Home". The last step is the page itself: no link. */
export type Crumb = { label: string; href?: string };

export function PageHero(props: {
  title: string;
  /** A line under the title: text, or text with marks such as a policy's blanks. */
  lead?: ReactNode;
  crumbs?: readonly Crumb[];
  /** More content under the title, such as buttons. */
  children?: ReactNode;
  /** A picture beside the text (the prototype's `.phg`), such as a course cover. */
  side?: ReactNode;
}) {
  const t = useTranslations('site.page');
  const titleId = useId();
  const crumbs = props.crumbs ?? [];

  return (
    <section
      aria-labelledby={titleId}
      className="surface-dark relative isolate -mt-[72px] overflow-hidden bg-[radial-gradient(60%_80%_at_90%_0,var(--suffa-banner-glow),transparent_70%),linear-gradient(150deg,var(--suffa-banner-start),#0a43ae_55%,var(--suffa-banner-end))] pt-[112px] pb-24 text-white rtl:bg-[radial-gradient(60%_80%_at_10%_0,var(--suffa-banner-glow),transparent_70%),linear-gradient(210deg,var(--suffa-banner-start),#0a43ae_55%,var(--suffa-banner-end))]"
    >
      <StarField />
      <div
        className={
          props.side
            ? 'mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)] items-center gap-10 px-[max(5vw,16px)] max-[860px]:grid-cols-1'
            : 'mx-auto max-w-[1240px] px-[max(5vw,16px)]'
        }
      >
        <div>
          <nav aria-label={t('breadcrumb')}>
            <ol className="flex flex-wrap gap-1.5 text-sm text-(color:--suffa-banner-caption)">
              <li>
                <Link href="/" className="font-medium text-white hover:underline">
                  {t('home')}
                </Link>
              </li>
              {crumbs.map((crumb) => (
                <li key={crumb.label} className="flex gap-1.5">
                  <span aria-hidden="true">›</span>
                  {crumb.href ? (
                    <Link href={crumb.href} className="font-medium text-white hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1
            id={titleId}
            className="mt-2.5 font-display text-[clamp(32px,4.6vw,52px)] leading-[1.05] font-bold [text-wrap:wrap]"
          >
            {props.title}
          </h1>
          {props.lead ? (
            <p className="mt-3 max-w-[60ch] text-lg text-(color:--suffa-banner-description)">
              {props.lead}
            </p>
          ) : null}
          {props.children}
        </div>
        {props.side}
      </div>
      <PageWave />
    </section>
  );
}

/** The prototype's page wave (smaller than the home hero's), fading into the page colour. */
function PageWave() {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className="absolute inset-x-0 -bottom-px h-[clamp(50px,6vw,90px)] w-full text-paper-alt rtl:-scale-x-100"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="var(--suffa-green)" />
          <stop offset="1" stopColor="var(--suffa-illustration-highlight)" />
        </linearGradient>
      </defs>
      <path
        d="M0 30C240 80 480 0 760 36S1200 80 1440 20V90H0Z"
        fill={`url(#${id})`}
        opacity=".35"
      />
      <path d="M0 54C260 92 520 20 800 54S1220 86 1440 46V90H0Z" fill="currentColor" />
    </svg>
  );
}
