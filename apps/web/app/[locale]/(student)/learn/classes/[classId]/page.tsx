import { LessonView } from '@/components/learn/lesson-view';
import { prepareLocale } from '@/i18n/locale';

export default async function LessonPage({
  params,
}: {
  params: Promise<{ locale: string; classId: string }>;
}) {
  await prepareLocale(params);
  const { classId } = await params;
  return <LessonView key={classId} classId={classId} />;
}
