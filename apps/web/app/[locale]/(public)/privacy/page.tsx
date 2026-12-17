import { Notice } from '@suffa/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Icon } from '@/components/home/icons';
import { wrap } from '@/components/home/parts';
import { PageHero } from '@/components/site/page-hero';
import { PolicyBlocks, PolicyText } from '@/components/site/policy-document';
import { localeFrom, prepareLocale } from '@/i18n/locale';
import { PRIVACY_POLICY_APPROVED, policyRobots, policyStatus } from '@/lib/site/legal';
import { parsePolicy } from '@/lib/site/policy';
import { readPrivacyPolicy } from '@/lib/site/policy.server';

type Params = { params: Promise<{ locale: string }> };

/** Read at build time. A draft while it is not approved or still has "[…]" blanks. */
function loadPolicy() {
  const policy = parsePolicy(readPrivacyPolicy());
  const status = policyStatus({
    approved: PRIVACY_POLICY_APPROVED,
    placeholders: policy.placeholders,
  });
  return { policy, status };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'site.privacy' });
  return { title: t('title'), description: t('description'), ...policyRobots(loadPolicy().status) };
}

// "Privacy Policy" of the approved website prototype (`privacy()` in
// design/prototypes/website/src/app.js). The text is the DRAFT in
// design/content/privacy-policy.txt, shown as it is: never edited or translated here.
// TODO(lead): fill its blanks, have a lawyer review it, then set PRIVACY_POLICY_APPROVED
// (lib/site/legal.ts). The page stays a draft while any blank is left.
// TODO(lead): a Malayalam version, translated by a person, never by a machine.
export default async function PrivacyPage({ params }: Params) {
  const locale = await prepareLocale(params);
  const t = await getTranslations('site.privacy');
  const meta = await getTranslations('common.meta');
  const { policy, status } = loadPolicy();

  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero
        title={t('title')}
        lead={
          <>
            {meta('title')} ·{' '}
            <span lang="en">
              <PolicyText text={policy.effective} onDark />
            </span>
          </>
        }
        crumbs={[{ label: t('title') }]}
      />
      <div className={`${wrap} py-[clamp(40px,5vw,72px)]`}>
        <div className="max-w-[860px]">
          {status === 'approved' ? null : (
            <Notice tone="warning" title={t('draftTitle')}>
              {t('draftBody')}
            </Notice>
          )}
          {locale === 'en' ? null : (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <Icon name="info" className="size-[18px]" />
              {t('englishOnly')}
            </p>
          )}
          <article lang="en" aria-label={policy.title}>
            <PolicyBlocks blocks={policy.blocks} />
          </article>
        </div>
      </div>
    </div>
  );
}
