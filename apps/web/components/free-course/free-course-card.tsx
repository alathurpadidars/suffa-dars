import type { CourseFormat } from '@suffa/contracts/catalogue';
import { pillClasses } from '@suffa/ui';
import type { ReactNode } from 'react';
import { Icon } from '@/components/home/icons';
import { Link } from '@/i18n/navigation';

// A free course as a cover card: the prototype's `.fc` (design/prototypes/website,
// `courses()` and the home page's free section). One card for both places: the home page
// fills it from its sample, the course list from the catalogue API. It only lays out
// what it is given, so it has no text of its own.

export function FreeCourseCard(props: {
  /** Where the card goes: the course's page. */
  href: string;
  title: string;
  /** The cover picture, filling the top of the card. */
  cover: ReactNode;
  /** The green tag on the cover ("FREE"). */
  tag: string;
  format: CourseFormat;
  /** The format on the cover ("Video", "Audio book"). */
  formatLabel: string;
  /** The button text at the end ("Open course"). The whole card is the link. */
  action: string;
  /** A second name under the title, in the other language. */
  altName?: { text: string; lang: string };
  about?: string | null;
  /** A short line beside the button, such as how many lessons there are. */
  note?: string;
}) {
  return (
    <li className="relative flex flex-col overflow-hidden rounded-[26px] border border-line bg-paper transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[16/8] overflow-hidden">
        {props.cover}
        <span className="absolute start-3.5 top-3.5 rounded-full bg-accent px-3 py-[5px] text-[13px] font-bold text-on-accent">
          {props.tag}
        </span>
        <span className="absolute end-3.5 bottom-3.5 flex items-center gap-1.5 rounded-full bg-[#06285a]/80 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-[6px]">
          <Icon name={props.format === 'audio' ? 'audio' : 'play'} />
          {props.formatLabel}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-[22px] pt-5 pb-6">
        <h3 className="font-display text-[22px] leading-[1.15] font-bold">
          {/* The whole card is the link; the title names it. Its focus ring is drawn just
              inside the card's edge, as the card clips anything outside it. */}
          <Link
            href={props.href}
            className="rounded-sm after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-[26px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-brand"
          >
            {props.title}
          </Link>
        </h3>
        {props.altName ? (
          <span lang={props.altName.lang} className="text-[15px] text-muted">
            {props.altName.text}
          </span>
        ) : null}
        {props.about ? <p className="text-muted">{props.about}</p> : null}
        {/* The prototype's `.fc .row`: the note and the button share a wrapping row. The
            button sits at the end on wide cards and wraps to the start on phones. */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3.5">
          {props.note ? <span className="text-sm text-muted">{props.note}</span> : null}
          <span
            aria-hidden="true"
            className={pillClasses({ className: 'ms-auto max-[520px]:ms-0' })}
          >
            {props.action}
          </span>
        </div>
      </div>
    </li>
  );
}
