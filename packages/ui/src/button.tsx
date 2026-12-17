import type { ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'quiet' | 'light' | 'outlineLight';
export type ButtonSize = 'md' | 'sm' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-display font-semibold whitespace-nowrap ' +
  'transition-[background-color,box-shadow,filter,transform] active:scale-[0.98] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ' +
  'disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 ' +
  'aria-disabled:cursor-progress aria-disabled:opacity-70';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-strong',
  // The blue gradient with a soft glow, as in the V12 app. For the one main call to action.
  accent:
    'bg-linear-to-br from-brand-bright to-brand-strong text-white shadow-glow hover:brightness-110',
  secondary: 'border border-line bg-paper text-ink shadow-card hover:border-line-strong',
  quiet: 'text-brand underline-offset-4 hover:underline',
  // For blue and navy surfaces: a white button, and a see-through one.
  light:
    'bg-paper text-brand-strong shadow-[0_10px_24px_-10px_rgb(2_18_58/0.6)] hover:bg-brand-soft',
  outlineLight: 'border border-white/40 bg-white/5 text-white backdrop-blur hover:bg-white/15',
};

const sizes: Record<ButtonSize, string> = {
  // 44 px high: the touch-target minimum in docs/11-ui-ux.md section 8.
  md: 'min-h-11 rounded-xl px-5 text-[15px]',
  sm: 'min-h-9 rounded-lg px-3.5 text-sm',
  lg: 'min-h-13 rounded-2xl px-6 text-base',
};

/** Button classes, also for links that look like buttons: <Link className={buttonClasses()}>. */
export function buttonClasses(
  options: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {},
): string {
  const { variant = 'primary', size = 'md', className } = options;
  return cn(base, variants[variant], variant === 'quiet' ? 'px-1' : sizes[size], className);
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}
