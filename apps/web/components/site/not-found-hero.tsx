import { pillClasses } from '@suffa/ui';
import { Link } from '@/i18n/navigation';
import { type Crumb, PageHero } from './page-hero';

// "Not found" as in the approved prototype (design/prototypes/website: the `nf` page of
// src/app.js): the page hero with the breadcrumb, the title, one line and a white button
// (`.ctas` with `.btn.w`). Shared by the site's "Page not found" and the course page's.

export function NotFoundHero(props: {
  title: string;
  lead: string;
  crumbs: readonly Crumb[];
  action: { label: string; href: string };
}) {
  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={props.title} lead={props.lead} crumbs={props.crumbs}>
        <div className="mt-[30px] flex flex-wrap gap-3">
          <Link href={props.action.href} className={pillClasses({ variant: 'white' })}>
            {props.action.label}
          </Link>
        </div>
      </PageHero>
    </div>
  );
}
