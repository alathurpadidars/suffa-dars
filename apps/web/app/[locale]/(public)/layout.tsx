import type { ReactNode } from 'react';
import { PublicSite } from '@/components/site/site-shell';
import { prepareLocale } from '@/i18n/locale';

/** The public website: home, courses and free classes. Sign-in is in (auth). */
export default async function SiteLayout(props: {
  params: Promise<{ locale: string }>;
  children: ReactNode;
}) {
  await prepareLocale(props.params);
  return <PublicSite>{props.children}</PublicSite>;
}
