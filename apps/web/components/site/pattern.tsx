import { useId } from 'react';

/**
 * The faint lattice of four-pointed stars from the V12 app's hero. Decoration only:
 * hidden from screen readers. Colour it with a text colour (currentColor).
 */
export function StarPattern({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={className} width="100%" height="100%">
      <defs>
        <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M22 4 27 17 40 22 27 27 22 40 17 27 4 22 17 17Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** The small gold sparkle (two four-pointed stars) on the V12 hero. Decoration only. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 60"
      className={className}
      fill="currentColor"
      style={{ filter: 'drop-shadow(0 4px 10px var(--suffa-sparkle-shadow))' }}
    >
      <path d="M30 4q5 18 22 22-17 4-22 22-5-18-22-22 17-4 22-22Z" />
      <path d="M50 42q2 7 8 8-6 2-8 8-2-6-8-8 6-1 8-8Z" opacity=".8" />
    </svg>
  );
}

/**
 * The star lattice of the approved prototypes: 56 px tiles, very faint. Put it in a
 * `relative isolate` box; it sits behind the content. Decoration only.
 *
 * The prototypes show it as a 300 x 150 px patch in the starting corner (the default
 * size of an SVG that has no width or height), so that is the default here too.
 */
export function StarField({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      className={className ?? 'absolute start-0 top-0 -z-10 h-[150px] w-[300px]'}
    >
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <path
            d="M28 6 34 22 50 28 34 34 28 50 22 34 6 28 22 22Z"
            fill="none"
            stroke="var(--suffa-pattern)"
            strokeOpacity=".1"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
