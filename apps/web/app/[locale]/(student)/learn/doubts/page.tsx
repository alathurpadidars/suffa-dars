import { MyDoubts } from '@/components/learn/my-doubts';
import { prepareLocale } from '@/i18n/locale';

export default async function MyDoubtsPage({ params }: { params: Promise<{ locale: string }> }) {
  await prepareLocale(params);
  return <MyDoubts />;
}
