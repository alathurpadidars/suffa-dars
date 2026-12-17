import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DoubtDetail } from '@/components/admin/doubt-detail';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string; doubtId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'admin' });
  return { title: t('meta.pageTitle', { page: t('doubts.title') }) };
}

export default async function AdminDoubtPage({ params }: Params) {
  await prepareLocale(params);
  const { doubtId } = await params;
  return <DoubtDetail key={doubtId} doubtId={doubtId} />;
}
