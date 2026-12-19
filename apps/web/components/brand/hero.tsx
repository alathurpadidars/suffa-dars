import { cn } from '@suffa/ui';
import { type ReactNode, useId } from 'react';
import { Sparkle, StarPattern } from '@/components/site/pattern';

/**
 * The full-width blue band of the V12 app: a blue-to-navy gradient with a faint star
 * lattice and a light in the top end corner, ending in a soft wave that fades into the
 * page below. `fade` is the colour of what comes after it. Text inside is white.
 */
export function HeroSection(props: {
  children: ReactNode;
  className?: string;
  /** The page colour under the wave. */
  fade?: 'paper' | 'paper-alt';
  sparkle?: boolean;
  labelledBy?: string;
}) {
  const id = useId();
  const { fade = 'paper-alt', sparkle = true } = props;
  return (
    <section
      aria-labelledby={props.labelledBy}
      className={cn('surface-dark relative isolate overflow-hidden text-on-dark', props.className)}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(155deg,#0d63ea_0%,#0a43ae_50%,#062a66_100%)]"
      />
      <StarPattern className="absolute inset-0 -z-10 text-(color:--suffa-pattern)/12 [mask-image:linear-gradient(to_bottom,var(--suffa-black),transparent_90%)]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(55%_70%_at_88%_6%,var(--suffa-hero-glow),transparent_70%)] rtl:bg-[radial-gradient(55%_70%_at_12%_6%,var(--suffa-hero-glow),transparent_70%)]"
      />
      {sparkle ? (
        <Sparkle className="absolute end-[5%] top-6 -z-10 size-12 text-sparkle sm:size-16" />
      ) : null}
      {props.children}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 70"
        preserveAspectRatio="none"
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full sm:h-16 rtl:-scale-x-100',
          fade === 'paper' ? 'text-paper' : 'text-paper-alt',
        )}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--suffa-green)" />
            <stop offset="1" stopColor="var(--suffa-illustration-highlight)" />
          </linearGradient>
        </defs>
        <path d="M400 24C334 56 252 6 172 22S42 44 0 18V70H400Z" fill="currentColor" />
        <path
          d="M400 24C334 56 252 6 172 22S42 44 0 18V70H400Z"
          fill={`url(#${id})`}
          opacity=".35"
        />
        <path d="M400 48C334 78 252 30 172 48S42 68 0 44V70H400Z" fill="currentColor" />
      </svg>
    </section>
  );
}

/** A small frosted label with a green dot, for the top of a hero ("Alathurpadi Dars, online"). */
export function HeroTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[13px] font-semibold text-(color:--suffa-navigation-text)">
      <span aria-hidden="true" className="live-dot" />
      {children}
    </span>
  );
}
