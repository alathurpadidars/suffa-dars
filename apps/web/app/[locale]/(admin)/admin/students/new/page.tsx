import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/admin/page-header';
import { BackLink } from '@/components/admin/student-detail';
import { StudentForm } from '@/components/admin/student-form';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'admin' });
  return { title: t('meta.pageTitle', { page: t('studentForm.title') }) };
}

export default async function AdminNewStudentPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('admin.studentForm');
  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/admin/students" label={t('back')} />
      <PageHeader title={t('title')} description={t('description')} />
      <StudentForm />
    </div>
  );
}
