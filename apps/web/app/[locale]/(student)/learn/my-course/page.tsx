import { MyEnrolments } from '@/components/learn/my-enrolments';
import { prepareLocale } from '@/i18n/locale';

export default async function MyCoursePage({ params }: { params: Promise<{ locale: string }> }) {
  await prepareLocale(params);
  return <MyEnrolments />;
}
