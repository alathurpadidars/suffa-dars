import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './cn';

export type NoticeTone = 'success' | 'danger' | 'warning';

const tones: Record<NoticeTone, { box: string; Icon: typeof Info }> = {
  success: { box: 'border-success/30 bg-success-soft text-success', Icon: CircleCheck },
  danger: { box: 'border-danger/30 bg-danger-soft text-danger', Icon: CircleAlert },
  warning: { box: 'border-warning/30 bg-warning-soft text-warning', Icon: Info },
};

/**
 * A message block. Pass role="status" for results (read politely) and role="alert"
 * for errors that need attention now. Children are body text in the ink colour.
 */
export function Notice(props: {
  tone: NoticeTone;
  title: ReactNode;
  children?: ReactNode;
  role?: 'status' | 'alert';
  className?: string;
}) {
  const { tone, title, children, role, className } = props;
  const { box, Icon } = tones[tone];
  return (
    <div role={role} className={cn('flex gap-3 rounded-2xl border px-4 py-3.5', box, className)}>
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-medium">{title}</p>
        {children ? <div className="text-[15px] text-ink">{children}</div> : null}
      </div>
    </div>
  );
}
