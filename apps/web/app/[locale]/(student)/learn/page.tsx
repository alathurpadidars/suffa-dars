import { LearningHome } from '@/components/learn/learning-home';
import { prepareLocale } from '@/i18n/locale';

export default async function LearnPage({ params }: { params: Promise<{ locale: string }> }) {
  await prepareLocale(params);
  return <LearningHome />;
}
