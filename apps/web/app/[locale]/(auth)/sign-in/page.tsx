import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { SignInFlow } from '@/components/site/sign-in-flow';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { isPreviewAvailable } from '@/lib/preview-access';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  if (!isPreviewAvailable()) return {};
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'auth.meta' });
  return { title: t('title'), robots: { index: false, follow: false } };
}

/** Sign-in and registration in one flow. Development preview only, like /learn and /admin. */
export default async function SignInPage(
  props: Params & { searchParams: Promise<{ next?: string; mode?: string }> },
) {
  await prepareLocale(props.params);
  if (!isPreviewAvailable()) notFound();
  const { next, mode } = await props.searchParams;
  // Only paths on this site: "//host" and "/\host" would lead to another origin.
  const safeNext = next && /^\/(?![/\\])/.test(next) ? next : '/learn';
  return <SignInFlow next={safeNext} register={mode === 'register'} />;
}
