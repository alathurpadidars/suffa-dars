import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { wrap } from '@/components/home/parts';
import { FaqList } from '@/components/site/faq-list';
import { ContactBox } from '@/components/site/help/contact-box';
import { FeedbackForm } from '@/components/site/help/feedback-form';
import { PageHero } from '@/components/site/page-hero';
import { localeFrom, prepareLocale } from '@/i18n/locale';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getTranslations({ locale: await localeFrom(params), namespace: 'site.help' });
  return { title: t('title'), description: t('lead') };
}

// "Help and support" of the approved website prototype (`help()` in
// design/prototypes/website/src/app.js): the questions, then how to reach SUFFA.
// Fixed text, so it needs no API. Contact details: lib/site/support.ts (TODO(lead)).
export default async function HelpPage({ params }: Params) {
  await prepareLocale(params);
  const t = await getTranslations('site.help');
  const nav = await getTranslations('site.nav');
  const faq = await getTranslations('site.home.faq');

  return (
    <div className="theme-auto bg-paper-alt text-ink">
      <PageHero title={t('title')} lead={t('lead')} crumbs={[{ label: nav('help') }]} />
      <div
        className={`${wrap} grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-8 py-[clamp(40px,5vw,72px)] max-[900px]:grid-cols-1`}
      >
        <section aria-labelledby="questions-title" className="max-w-[860px]">
          <h2
            id="questions-title"
            className="mb-2 font-display text-[28px] leading-[1.15] font-bold"
          >
            {faq('title')}
          </h2>
          <FaqList />
        </section>
        <aside className="sticky top-24 grid gap-4 max-[900px]:static">
          <ContactBox />
          <FeedbackForm />
        </aside>
      </div>
    </div>
  );
}
