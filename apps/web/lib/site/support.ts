// How visitors reach the SUFFA team, for the Help page. In the prototype staff set these
// in admin → Settings (design/prototypes/shared/suffa-store.js: supportWhatsApp,
// supportEmail, supportHours); there is no API for them yet.

export type SupportContact = {
  /** The support WhatsApp number in any format, such as "+91 98765 43210". */
  whatsApp: string | null;
  email: string | null;
  /** Office hours as staff write them, such as "9 am to 5 pm IST". */
  hours: string | null;
};

/**
 * TODO(lead): the official support WhatsApp number, support email and office hours.
 * Until they are given, the Help page shows no contact button.
 */
export const SUPPORT_CONTACT: SupportContact = { whatsApp: null, email: null, hours: null };

/**
 * Whether the feedback form can send. There is no API endpoint for feedback yet, so the
 * form is shown but switched off. TODO(lead): an endpoint for feedback (Navar's lanes).
 */
export const FEEDBACK_AVAILABLE = false;

/** The digits of a WhatsApp number, for https://wa.me/<digits>; null when there are none. */
export function whatsAppDigits(number: string | null): string | null {
  const digits = (number ?? '').replace(/\D/g, '');
  return digits === '' ? null : digits;
}

/**
 * Which line the contact box shows, in the prototype's order: WhatsApp first, then email,
 * then the feedback form. "pending" when there is no way to reach SUFFA yet.
 */
export function contactLine(
  contact: SupportContact,
  feedbackAvailable: boolean,
): 'whatsApp' | 'email' | 'form' | 'pending' {
  if (whatsAppDigits(contact.whatsApp)) return 'whatsApp';
  if (contact.email?.trim()) return 'email';
  return feedbackAvailable ? 'form' : 'pending';
}
