import { cn } from '@suffa/ui';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { coverFor } from '@/lib/covers';
import { FlowWaves } from './flow-waves';

/**
 * A subject's cover picture filling its box, or the blue V12 card with waves when the
 * subject has no cover yet. Decoration: the title next to it says what it is.
 * `children` sit on top (tags, a play button).
 */
export function SubjectCover(props: {
  code: string;
  className?: string;
  sizes?: string;
  shade?: boolean;
  dim?: boolean;
  priority?: boolean;
  children?: ReactNode;
}) {
  const cover = coverFor(props.code);
  return (
    <span className={cn('relative isolate block overflow-hidden bg-navy', props.className)}>
      {cover ? (
        <Image
          src={cover}
          alt=""
          fill
          sizes={props.sizes ?? '(min-width: 1024px) 25vw, 50vw'}
          placeholder="blur"
          priority={props.priority}
          className={cn('-z-20 object-cover', props.dim && 'grayscale-[0.7]')}
        />
      ) : (
        <span aria-hidden="true" className="surface-sig absolute inset-0 -z-20">
          <FlowWaves />
        </span>
      )}
      {props.shade ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-b from-transparent via-navy/60 to-(color:--suffa-cover-shade)/95"
        />
      ) : null}
      {props.children}
    </span>
  );
}
