import { cn } from './cn';

/**
 * The round buttons of the approved prototypes (design/prototypes): 50 px high, fully
 * rounded, Inter semibold. Use on <a> or <button>: <Link className={pillClasses()}>.
 * The older Button stays for pages not rebuilt yet.
 */
export type PillVariant = 'solid' | 'white' | 'glass' | 'outline';
export type PillSize = 'md' | 'sm';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold whitespace-nowrap ' +
  'transition-[transform,box-shadow,background-color] duration-200 active:scale-[0.97] ' +
  'disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-70';

const variants: Record<PillVariant, string> = {
  // The main action: a blue gradient with a glow.
  solid:
    'bg-[linear-gradient(160deg,#2f7bff,#0859df)] text-white shadow-[0_14px_28px_-14px_#0859df]',
  // On blue: white with deep blue text.
  white: 'bg-white text-[#0a3a9a]',
  // On blue: frosted glass.
  glass: 'border border-white/25 bg-white/12 text-white backdrop-blur-[8px]',
  // On page surfaces.
  outline: 'border border-line bg-paper text-brand-ink',
};

const sizes: Record<PillSize, string> = {
  md: 'min-h-[50px] px-6 text-base',
  // Header buttons: 44 px, the touch-target minimum (docs/11 section 8).
  sm: 'min-h-11 px-[18px] text-[15px]',
};

export function pillClasses(
  options: { variant?: PillVariant; size?: PillSize; className?: string } = {},
): string {
  const { variant = 'solid', size = 'md', className } = options;
  return cn(base, variants[variant], sizes[size], className);
}
