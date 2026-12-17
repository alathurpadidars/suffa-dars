import { MyProfile } from '@/components/learn/my-profile';
import { prepareLocale } from '@/i18n/locale';

export default async function MyProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  await prepareLocale(params);
  return <MyProfile />;
}
