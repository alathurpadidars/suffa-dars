import { ApplyFlow } from '@/components/learn/apply-flow';
import { prepareLocale } from '@/i18n/locale';

export default async function ApplyPage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  await prepareLocale(params);
  const { code } = await params;
  return <ApplyFlow key={code} code={decodeURIComponent(code)} />;
}
