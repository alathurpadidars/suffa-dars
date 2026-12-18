import { PaymentResult } from '@/components/learn/payment-result';
import { prepareLocale } from '@/i18n/locale';

export default async function PaymentResultPage({
  params,
}: {
  params: Promise<{ locale: string; paymentId: string }>;
}) {
  await prepareLocale(params);
  const { paymentId } = await params;
  return <PaymentResult key={paymentId} paymentId={decodeURIComponent(paymentId)} />;
}
