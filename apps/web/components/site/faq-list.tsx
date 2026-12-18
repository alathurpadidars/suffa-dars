import { useTranslations } from 'next-intl';
import { Icon } from '@/components/home/icons';

// The questions of the approved prototype (`faqHTML()` in design/prototypes/website/src/
// app.js), on the home page and the Help page. Each answer opens in place: <details> works
// with the keyboard (Tab, then Enter or Space) and screen readers without any script.
// In the prototype staff edit the questions in admin → Site content; there is no API yet.
// TODO(lead): approve the answers (site.home.faq).
//
// The answers say only what docs/decision-log.md decides: the free courses (D-02), the
// fee per course and when its months count (D-04, D-20), that payment is not open yet, the
// private Women's course (D-06) and recorded classes (D-05). Left out until decided or
// built: payment methods and receipts (#31, #33), time zones, the guest preview, and the
// prototype's "How do I ask a doubt?" (the doubts page is not built; it shows "Soon").

export const FAQ_KEYS = ['free', 'fee', 'pay', 'women', 'abroad'] as const;

export function FaqList() {
  const t = useTranslations('site.home.faq');
  return (
    <div>
      {FAQ_KEYS.map((key) => (
        <details key={key} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-1 py-5 font-display text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
            {t(`${key}.q`)}
            <Icon
              name="plus"
              strokeWidth={2}
              className="text-brand-ink transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
            />
          </summary>
          <p className="max-w-[70ch] px-1 pb-5 text-muted">{t(`${key}.a`)}</p>
        </details>
      ))}
    </div>
  );
}
