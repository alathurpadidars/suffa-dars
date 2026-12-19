import { cn } from '@suffa/ui';
import type { ReactNode } from 'react';

// Layout pieces shared by the home page sections, with the prototype's measurements.

export const wrap = 'mx-auto max-w-[1240px] px-[max(5vw,16px)]';
export const band = 'py-[clamp(56px,7vw,104px)]';
export const h2Class =
  'font-display text-[clamp(28px,3.6vw,42px)] leading-[1.1] font-bold [text-wrap:wrap]';
/** The lead paragraph without its colour, for dark cards that set their own. */
export const leadBase = 'mt-3 max-w-[60ch] text-[17px]';
export const leadClass = `${leadBase} text-muted`;
export const gradientBlue =
  'bg-[linear-gradient(160deg,var(--suffa-illustration-blue),var(--suffa-blue))]';

/** A small green label above a section title. */
export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-[5px] text-[13px] font-semibold',
        className ?? 'bg-accent/15 text-accent-ink',
      )}
    >
      {children}
    </span>
  );
}

/** Section title, a line under it, and an optional action at the end. */
export function SectionHead(props: {
  id: string;
  title: string;
  lead?: string;
  pill?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {props.pill ? <Pill>{props.pill}</Pill> : null}
        <h2 id={props.id} className={cn(h2Class, props.pill && 'mt-3')}>
          {props.title}
        </h2>
        {props.lead ? <p className={leadClass}>{props.lead}</p> : null}
      </div>
      {props.action}
    </div>
  );
}
