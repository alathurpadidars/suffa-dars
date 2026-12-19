import type { ReactNode } from 'react';
import { StarField } from '@/components/site/pattern';

/**
 * The blue band at the top of every admin page, as in the approved prototype
 * (design/prototypes/admin, `band()`): the page title, one line saying what the page is for,
 * and the page's main actions. On blue, give actions `pillClasses({ variant: 'white' })`
 * or `'glass'` (@suffa/ui). On phones the actions move under the text.
 */
export function PageHeader(props: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="surface-dark relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl bg-[radial-gradient(60%_90%_at_95%_0,var(--suffa-banner-glow),#0000_70%),linear-gradient(140deg,var(--suffa-banner-start),#0a43ae_55%,var(--suffa-banner-end))] px-6 pt-6 pb-[30px] text-white md:flex-row md:items-start md:justify-between md:px-7">
      <StarField className="absolute inset-0 -z-10 size-full" />
      <div className="min-w-0">
        <h1 className="font-display text-[clamp(26px,3vw,34px)] leading-[1.2] font-bold">
          {props.title}
        </h1>
        {props.description ? (
          <p className="mt-1.5 max-w-[70ch] text-[15px] text-(color:--suffa-banner-description)">
            {props.description}
          </p>
        ) : null}
      </div>
      {props.action ? <div className="flex shrink-0 flex-wrap gap-2">{props.action}</div> : null}
    </section>
  );
}
