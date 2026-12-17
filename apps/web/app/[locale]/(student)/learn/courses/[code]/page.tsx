import { MyCourseDetail } from '@/components/learn/my-course';
import { prepareLocale } from '@/i18n/locale';

export default async function MyCoursePage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  await prepareLocale(params);
  const { code } = await params;
  return <MyCourseDetail key={code} code={decodeURIComponent(code)} />;
}
