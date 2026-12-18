import { cn, pillClasses } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { Icon } from '@/components/home/icons';
import {
  contactLine,
  FEEDBACK_AVAILABLE,
  SUPPORT_CONTACT,
  type SupportContact,
  whatsAppDigits,
} from '@/lib/site/support';

// "Contact SUFFA" of the approved prototype's Help page (`help()` in
// design/prototypes/website/src/app.js): a line on how SUFFA replies, then a WhatsApp
// button and an email button when SUFFA has given them.

export const boxClass =
  'rounded-[24px] border border-line bg-paper p-[clamp(18px,3vw,28px)] text-ink';

export function ContactBox({
  contact = SUPPORT_CONTACT,
  feedbackAvailable = FEEDBACK_AVAILABLE,
}: {
  /** For tests; the page uses the settings in lib/site/support.ts. */
  contact?: SupportContact;
  feedbackAvailable?: boolean;
}) {
  const t = useTranslations('site.help.contact');
  const line = contactLine(contact, feedbackAvailable);
  const whatsApp = whatsAppDigits(contact.whatsApp);
  const email = contact.email?.trim() || null;
  const hours = contact.hours?.trim() || null;

  return (
    <section id="contact" aria-labelledby="contact-title" className={boxClass}>
      <h3 id="contact-title" className="font-display text-lg leading-[1.15] font-bold">
        {t('title')}
      </h3>
      <p className={cn('mt-1.5 text-[15px] text-muted', (whatsApp || email) && 'mb-3.5')}>
        {line === 'pending' ? t('pending') : hours ? t(`${line}Hours`, { hours }) : t(line)}
      </p>
      {whatsApp ? (
        <a
          href={`https://wa.me/${whatsApp}`}
          target="_blank"
          rel="noopener noreferrer"
          className={pillClasses({ variant: 'solid', className: 'w-full' })}
        >
          <Icon name="chat" />
          {t('whatsAppButton')}
          <span className="sr-only">{t('newTab')}</span>
        </a>
      ) : null}
      {email ? (
        <a
          href={`mailto:${email}`}
          className={pillClasses({
            variant: whatsApp ? 'outline' : 'solid',
            className: `w-full whitespace-normal [overflow-wrap:anywhere] ${whatsApp ? 'mt-2.5' : ''}`,
          })}
        >
          <Icon name="mail" />
          {email}
        </a>
      ) : null}
    </section>
  );
}
