import type { Db } from '@suffa/db';
import { messages } from '@suffa/i18n';
import { formatMessage, type Locale } from '../../core/locale';
import { type EmailMessage, type EmailProvider, renderEmail } from '../../providers/email';
import { getEnrolmentFacts } from '../enrolments';
import { getPaymentFacts } from '../payments';
import { getContact } from '../users';
import { formatDate, formatDay, formatMoney } from './format';
import { claimDelivery, type DeliveryKind, finishDelivery } from './repository';

type Draft = Pick<EmailMessage, 'subject' | 'html' | 'text'>;

/**
 * Sends one email about `entityId` to the person, once: a second call for the
 * same email does nothing, even after a failure (the worker will retry later).
 * A person who signed in with a phone number has no email address: nothing is
 * sent (WhatsApp messages come later).
 */
async function sendOnce(
  db: Db,
  email: EmailProvider,
  delivery: { kind: DeliveryKind; entityId: string; userId: string },
  draft: (locale: Locale, name: string | null) => Promise<Draft | undefined>,
): Promise<void> {
  if (!(await claimDelivery(db, delivery))) return;
  const contact = await getContact(db, delivery.userId);
  if (!contact?.email) {
    await finishDelivery(db, delivery.kind, delivery.entityId, 'no_address');
    return;
  }
  try {
    const content = await draft(contact.locale, contact.fullName);
    if (!content) throw new Error(`No ${delivery.kind} facts for ${delivery.entityId}`);
    await email.send({
      to: contact.email,
      ...content,
      category: delivery.kind,
      idempotencyKey: `${delivery.kind}:${delivery.entityId}`,
    });
  } catch (err) {
    await finishDelivery(db, delivery.kind, delivery.entityId, 'failed');
    throw err;
  }
  await finishDelivery(db, delivery.kind, delivery.entityId, 'sent');
}

const greeting = (locale: Locale, name: string | null) =>
  name
    ? formatMessage(messages[locale].email.greeting, { name })
    : messages[locale].email.greetingNoName;

/** The receipt of a payment Razorpay confirmed (event `payment.confirmed`). */
export async function sendReceipt(
  db: Db,
  email: EmailProvider,
  event: { paymentId: string; userId: string },
): Promise<void> {
  await sendOnce(
    db,
    email,
    { kind: 'receipt', entityId: event.paymentId, userId: event.userId },
    async (locale, name) => {
      const payment = await getPaymentFacts(db, event.paymentId, locale);
      if (!payment?.receiptNo || !payment.paidAt) return undefined;
      const text = messages[locale].email;
      const values = {
        receiptNo: payment.receiptNo,
        course: payment.course.title,
        months: payment.plan.months,
        date: formatDay(new Date(payment.paidAt), locale),
      };
      return {
        subject: formatMessage(text.receipt.subject, values),
        ...renderEmail({
          paragraphs: [
            greeting(locale, name),
            text.receipt.intro,
            formatMessage(text.receipt.details, values),
            text.receipt.keep,
          ],
          highlight: formatMoney(payment.amountMinor, locale),
          highlightAfter: 2,
          footer: text.footer,
        }),
      };
    },
  );
}

/** The welcome email when a place turns active: paid, or enrolled by hand. */
export async function sendWelcome(
  db: Db,
  email: EmailProvider,
  event: { enrolmentId: string; userId: string },
): Promise<void> {
  await sendOnce(
    db,
    email,
    { kind: 'welcome', entityId: event.enrolmentId, userId: event.userId },
    async (locale, name) => {
      const enrolment = await getEnrolmentFacts(db, event.enrolmentId, locale);
      if (enrolment?.status !== 'active') return undefined;
      const text = messages[locale].email;
      const course = enrolment.course.title;
      // The last paid day: access ends at midnight (India) at its end.
      const lastDay = enrolment.accessUntil
        ? new Date(new Date(enrolment.accessUntil).getTime() - 1)
        : null;
      return {
        subject: formatMessage(text.welcome.subject, { course }),
        ...renderEmail({
          paragraphs: [
            greeting(locale, name),
            formatMessage(text.welcome.intro, { course }),
            formatMessage(text.welcome.start, {
              date: formatDate(enrolment.batch.startsOn, locale),
            }),
            ...(lastDay
              ? [formatMessage(text.welcome.paidUntil, { date: formatDay(lastDay, locale) })]
              : []),
            text.welcome.next,
          ],
          footer: text.footer,
        }),
      };
    },
  );
}
