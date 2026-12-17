'use client';

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react';

// The Men's / Women's switch of the Fees page: the prototype's `.seg` buttons
// (design/prototypes/website, `fees()`), built as the ARIA tabs pattern. Each panel is
// rendered on the server and passed in; this only chooses which one shows. Arrow keys,
// Home and End move between the tabs; Tab moves into the open panel.
//
// The open tab is kept in the address ("?course=women", lib/site/navigation.ts): the page
// opens at the tab the address names, and choosing a tab updates the address without
// loading the page again, so a shared link and the language switch keep the same course.

export type FeeCourseTab = { id: string; title: string; panel: ReactNode };

type FeeCourseTabsProps = {
  label: string;
  tabs: readonly FeeCourseTab[];
  /** The tab open first, from the address; the first tab when it names none of them. */
  selected?: string;
  /**
   * The query parameter that holds the open tab's id. Leave it out where the page does not
   * read it back (the home page), so the address never names a tab the page ignores.
   */
  param?: string;
};

export function FeeCourseTabs({ label, tabs, selected, param }: FeeCourseTabsProps) {
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      tabs.findIndex((tab) => tab.id === selected),
    ),
  );
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
    let next: number | null = null;
    if (step !== undefined) next = (active + step + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    choose(next);
    buttons.current[next]?.focus();
  }

  function choose(index: number) {
    setActive(index);
    const tab = tabs[index];
    if (!tab || !param) return;
    // replaceState, not a navigation: the panels are already here, and Next.js keeps its
    // router in step with it. The Back button still leaves the page, as before.
    const url = new URL(window.location.href);
    url.searchParams.set(param, tab.id);
    window.history.replaceState(window.history.state, '', url);
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="grid max-w-[420px] auto-cols-fr grid-flow-col gap-1.5 rounded-2xl border border-line bg-band p-[5px]"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${tab.id}`}
            aria-selected={index === active}
            aria-controls={`${base}-panel-${tab.id}`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => choose(index)}
            className={
              index === active
                ? 'min-h-11 rounded-xl bg-paper px-3 text-[14.5px] font-semibold text-brand-ink shadow-[0_6px_14px_-10px_#0b1f4b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
                : 'min-h-11 rounded-xl px-3 text-[14.5px] font-semibold text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
            }
          >
            {tab.title}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-panel-${tab.id}`}
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={index !== active}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the ARIA tabs pattern makes the panel focusable.
          tabIndex={0}
          className="mt-7 rounded-[26px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          {tab.panel}
        </div>
      ))}
    </div>
  );
}
