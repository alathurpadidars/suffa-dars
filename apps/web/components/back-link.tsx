import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-9 items-center gap-1.5 self-start rounded-full bg-brand-tint ps-2.5 pe-3.5 text-sm font-semibold text-brand hover:bg-brand-soft"
    >
      <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
      {label}
    </Link>
  );
}
