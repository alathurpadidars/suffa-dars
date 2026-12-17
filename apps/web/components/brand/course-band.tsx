import type { CourseAudience } from '@suffa/contracts/catalogue';
import { cn } from '@suffa/ui';
import type { ReactNode } from 'react';
import { FlowWaves } from './flow-waves';

// The coloured band at the top of a course card, as in the V12 app: blue for the men's
// track, green for the women's, teal for free series open to all. Each gradient keeps
// white text at 4.5:1 or more from its lightest corner.
const bands: Record<CourseAudience, string> = {
  men: 'bg-[linear-gradient(140deg,#0859df_0%,#0848c2_48%,#06285a_100%)]',
  women: 'bg-[linear-gradient(140deg,#13785e_0%,#0f6152_48%,#06285a_100%)]',
  all: 'bg-[linear-gradient(140deg,#0e7490_0%,#0b5a73_48%,#083b4f_100%)]',
};

export function CourseBand(props: {
  audience: CourseAudience;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'surface-dark relative isolate overflow-hidden text-white',
        bands[props.audience],
        props.className,
      )}
    >
      <FlowWaves className="opacity-70" />
      {props.children}
    </div>
  );
}
