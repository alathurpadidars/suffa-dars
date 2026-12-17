import { Notice } from '@suffa/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { wrap } from '@/components/home/parts';
import { PageHero } from '@/components/site/page-hero';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { policyRobots, policyStatus, REFUND_POLICY_APPROVED } from '@/lib/site/legal';

type Params = { params: Promise<{ locale: string }> };

// There is no refund policy text yet: the page says so and states no rule at all.
// TODO(lead): the refund policy (who can get a refund, how to ask, how long it takes),
// reviewed by a lawyer. Razorpay asks for it on the site. Put it in
// design/content/refund-policy.txt and show it with PolicyBlocks, as the privacy page does.
// Do not publish the 7-day / 3-lesson idea (docs/00-open-questions.md K3, docs/19) here
// until SUFFA confirms it.
const status = policyStatus({ approved: REFUND_POLICY_APPROVED, placeholders: null });

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'site.refund' });
  return { title: t('title'), description: t('description'), ...policyRobots(status) };
}

export default async function RefundPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('site.refund');
  const meta = await getTranslations('common.meta');

  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={t('title')} lead={meta('title')} crumbs={[{ label: t('title') }]} />
      <div className={`${wrap} py-[clamp(40px,5vw,72px)]`}>
        <div className="max-w-[860px]">
          <Notice tone="warning" title={t('pendingTitle')}>
            {t('pendingBody')}
          </Notice>
          <p className="mt-6 max-w-[75ch] text-muted">
            {t('paymentQuestion')}{' '}
            <Link href="/help" className="font-semibold text-brand-ink underline">
              {t('contactLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
