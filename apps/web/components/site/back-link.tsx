import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';

/** "← Back" as a frosted pill on the blue page band. */
export function BackOnDark({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-9 items-center gap-1.5 self-start rounded-full border border-white/15 bg-white/10 ps-2.5 pe-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
    >
      <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
      {label}
    </Link>
  );
}
