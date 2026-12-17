import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from './cn';

const control =
  'min-h-12 w-full rounded-xl border border-line bg-paper px-3.5 text-base text-ink ' +
  'placeholder:text-dim transition-[border-color,box-shadow] ' +
  'focus-visible:border-brand-bright focus-visible:ring-4 focus-visible:ring-brand-bright/20 focus-visible:outline-none ' +
  'aria-invalid:border-danger disabled:bg-paper-alt disabled:text-muted';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={cn(control, 'min-h-28 py-2.5 leading-relaxed', className)} {...props} />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(control, 'pe-8', className)} {...props} />;
}
