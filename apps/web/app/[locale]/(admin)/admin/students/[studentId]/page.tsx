import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { StudentDetail } from '@/components/admin/student-detail';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string; studentId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'admin' });
  return { title: t('meta.pageTitle', { page: t('students.title') }) };
}

export default async function AdminStudentPage(
  props: Params & { searchParams: Promise<{ added?: string }> },
) {
  await prepareLocale(props.params);
  const { studentId } = await props.params;
  const { added } = await props.searchParams;
  // key: a new student id starts with a fresh "added" message.
  return <StudentDetail key={studentId} studentId={studentId} added={added === '1'} />;
}
