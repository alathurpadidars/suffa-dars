import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ClassEditor } from '@/components/admin/class-editor';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string; classId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params) });
  return { title: t('admin.meta.pageTitle', { page: t('media.classes.form.titleEdit') }) };
}

export default async function EditClassPage({ params }: Params) {
  await prepareLocale(params);
  const { classId } = await params;
  return <ClassEditor classId={classId} />;
}
