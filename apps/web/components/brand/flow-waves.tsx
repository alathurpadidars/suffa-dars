import { cn } from '@suffa/ui';
import { useId } from 'react';

/**
 * The flowing blue and green waves of the V12 app's dark cards, anchored to the
 * bottom end corner. Put it in a `relative isolate overflow-hidden` box. Decoration only.
 * The fills are kept faint enough that white text crossing them stays above 4.5:1.
 */
export function FlowWaves({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 200"
      preserveAspectRatio="xMaxYMax meet"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 size-full rtl:-scale-x-100',
        className,
      )}
    >
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="var(--suffa-illustration-blue)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--suffa-illustration-blue)" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="var(--suffa-green)" stopOpacity=".15" />
          <stop offset="1" stopColor="var(--suffa-green)" stopOpacity=".45" />
        </linearGradient>
      </defs>
      <path d="M110 200C160 172 180 116 246 100S330 44 360 14V200Z" fill={`url(#${id}a)`} />
      <path d="M170 200C212 178 240 146 296 134S350 104 360 92V200Z" fill={`url(#${id}c)`} />
      <g fill="none" strokeLinecap="round">
        <path
          d="M40 196C124 164 152 96 232 80S322 22 372 2"
          stroke="var(--suffa-illustration-sky)"
          strokeOpacity=".6"
          strokeWidth="1.4"
        />
        <path
          d="M64 204C146 174 172 110 252 96S332 38 372 20"
          stroke="var(--suffa-illustration-mint)"
          strokeOpacity=".55"
          strokeWidth="1.2"
        />
        <path
          d="M14 200C98 172 128 124 210 110S312 62 372 42"
          stroke="var(--suffa-white)"
          strokeOpacity=".22"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}
