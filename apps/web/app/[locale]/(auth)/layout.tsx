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
  return (
    <NextIntlClientProvider messages={{ common, site, auth }}>
      <SiteShell>{props.children}</SiteShell>
    </NextIntlClientProvider>
  );
}
