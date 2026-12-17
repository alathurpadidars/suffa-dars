import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/site/site-shell';
import { prepareLocale } from '@/i18n/locale';

/** The public website: home, courses and free classes. Sign-in is in (auth). */
export default async function SiteLayout(props: {
  params: Promise<{ locale: string }>;
  children: ReactNode;
}) {
  await prepareLocale(props.params);
  const { common, site } = await getMessages();
  // The home page renders on the server; its client parts need only these texts.
  const { hero, app } = site.home;
  return (
    <NextIntlClientProvider messages={{ common, site: { ...site, home: { hero, app } } }}>
      <SiteShell>{props.children}</SiteShell>
    </NextIntlClientProvider>
  );
}
