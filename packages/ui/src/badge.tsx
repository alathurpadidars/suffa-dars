import type { ReactNode } from 'react';
import { cn } from './cn';

export type BadgeTone =
  'neutral' | 'success' | 'warning' | 'danger' | 'brand' | 'accent' | 'women' | 'onDark';

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-brand-tint text-muted',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  brand: 'bg-brand-tint text-brand',
  accent: 'bg-accent-soft text-accent-ink',
  women: 'bg-track-women-soft text-track-women',
  // On photos, blue and navy surfaces: frosted, white text.
  onDark: 'border border-white/20 bg-navy-deep/55 text-white backdrop-blur',
};

/** A short status label (a "pill"). Always text, never colour alone (docs/11 section 8). */
export function Badge(props: { tone?: BadgeTone; icon?: ReactNode; children: ReactNode }) {
  const { tone = 'neutral', icon, children } = props;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] leading-none font-semibold whitespace-nowrap',
        tones[tone],
      )}
    >
      {icon}
      {children}
    </span>
  );
}
