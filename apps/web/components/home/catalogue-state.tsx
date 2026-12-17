import type { Course } from '@suffa/contracts/catalogue';
import { cn } from '@suffa/ui';
import type { CatalogueResult } from '@/lib/api/site.server';
import { Icon } from './icons';

// What the home page's catalogue sections share. The page asks GET /v1/courses once
// (lib/api/site.server.ts) and hands the answer to each section. A section without its
// data says why in a short note, and every other section shows as usual: the hero, the
// app, how to join, doubts, the timetable, about SUFFA and the questions never depend on
// the API.
//
// No <Suspense> placeholders: the page is built ahead of time and rebuilt in the
// background (revalidate), so visitors never wait for the API, and the built HTML holds
// the courses themselves, readable without JavaScript and by search engines.

/** The catalogue API's answer, asked once by the page. */
export type CatalogueAnswer = CatalogueResult<Course[]>;

/**
 * Why a catalogue section shows no courses: the API failed, or it has nothing published.
 * `tone="dark"` on the blue course card. A status, not an alert: the rest of the page is
 * still there and still useful.
 */
export function CatalogueNotice({
  children,
  tone = 'light',
  className,
}: {
  children: string;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <p
      role="status"
      className={cn(
        'flex max-w-[640px] items-start gap-2.5 rounded-[20px] px-5 py-4 text-[15px]',
        tone === 'dark'
          ? 'border border-white/15 bg-white/8 text-[#d3e2ff]'
          : 'border border-line bg-paper text-muted',
        className,
      )}
    >
      <Icon name="info" className="mt-0.5 size-[18px] shrink-0" />
      {children}
    </p>
  );
}
