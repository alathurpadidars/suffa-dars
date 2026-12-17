import type { ReactNode } from 'react';

/** Page title, one line saying what the page is for, and the page's main action. */
export function PageHeader(props: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
          {props.title}
        </h1>
        <span aria-hidden="true" className="title-rule-light mt-2" />
        {props.description ? (
          <p className="mt-2.5 max-w-prose text-[15px] text-muted">{props.description}</p>
        ) : null}
      </div>
      {props.action ? <div className="shrink-0">{props.action}</div> : null}
    </div>
  );
}
