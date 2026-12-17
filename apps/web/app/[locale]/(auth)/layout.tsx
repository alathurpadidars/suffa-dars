import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/site/site-shell';
import { prepareLocale } from '@/i18n/locale';

/** Sign-in and registration, inside the website's frame. */
export default async function AuthLayout(props: {
  params: Promise<{ locale: string }>;
  children: ReactNode;
}) {
  await prepareLocale(props.params);
  const { common, site, auth } = await getMessages();
  // The sign-in side panel uses the home page's "how it works" text; the rest of the
  // home text renders on the server only.
  const { how } = site.home;
  return (
    <NextIntlClientProvider messages={{ common, site: { ...site, home: { how } }, auth }}>
      <SiteShell>{props.children}</SiteShell>
    </NextIntlClientProvider>
  );
}
